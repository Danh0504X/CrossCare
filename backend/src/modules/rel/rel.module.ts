import {
  Body,
  ConflictException,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  IsEnum,
  IsIn,
  IsInt,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { ReceiptResult, Role } from "../../database/models";
import type {
  AuthenticatedRequest,
  CurrentUser,
} from "../../common/request-user";
import { Database, DatabaseModule } from "../../database/database.module";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";
import { orderScope } from "../orders/orders.module";

const business = [Role.ADMIN, Role.MANAGER, Role.SUPPORT_STAFF] as const;

class OrderDetailsDto {
  @IsString()
  @MaxLength(80)
  variant!: string;

  @IsInt()
  @Min(1)
  @Max(999)
  quantity!: number;

  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  recipientRef!: string;
}

class VerificationDto extends OrderDetailsDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  sku!: string;
}

class ReviewDto {
  @IsIn(["APPROVED", "REJECTED"])
  decision!: "APPROVED" | "REJECTED";
}

class ReceiptDto {
  @IsEnum(ReceiptResult)
  result!: ReceiptResult;

  @IsString()
  @MaxLength(1000)
  detail!: string;
}

function details(dto: OrderDetailsDto) {
  return {
    variant: dto.variant.trim(),
    quantity: dto.quantity,
    recipientRef: dto.recipientRef.trim(),
  };
}

const orderFields = {
  id: true,
  status: true,
  variant: true,
  quantity: true,
  recipientRef: true,
  product: {
    select: {
      sku: true,
      name: true,
      seller: { select: { id: true, name: true } },
    },
  },
} satisfies Record<string, unknown>;

function expected(order: {
  id: string;
  variant: string | null;
  quantity: number;
  recipientRef: string | null;
}) {
  return {
    variant: order.variant ?? "",
    quantity: order.quantity,
    recipientRef: order.recipientRef ?? "REF-" + order.id,
  };
}

function equalText(a: string, b: string) {
  return a.normalize("NFC").toLowerCase() === b.normalize("NFC").toLowerCase();
}

@Injectable()
class RelService {
  constructor(private readonly db: Database) {}

  async list(user: CurrentUser) {
    const rows = await this.db.order.findMany({
      where: orderScope(user),
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        ...orderFields,
        verification: {
          select: {
            sku: true,
            variant: true,
            quantity: true,
            recipientRef: true,
            valid: true,
            matches: true,
            checkedAt: true,
          },
        },
        corrections: {
          orderBy: [{ createdAt: "desc" }, { id: "asc" }],
          select: {
            id: true,
            variant: true,
            quantity: true,
            recipientRef: true,
            status: true,
          },
        },
        receipt: { select: { result: true, detail: true } },
      },
    });
    return rows.map((row) => ({ ...row, ...expected(row) }));
  }

  async verify(user: CurrentUser, orderId: string, dto: VerificationDto) {
    return this.db.transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, AND: [orderScope(user)], status: "CONFIRMED" },
        select: orderFields,
      });
      if (!order)
        throw new NotFoundException("Đơn không khả dụng để kiểm chứng");
      await tx.order.serializeWrite({ id: orderId });
      const target = expected(order);
      const observed = { ...details(dto), sku: dto.sku.trim() };
      const result = {
        ...observed,
        valid: true,
        checkedAt: new Date(),
        matches:
          equalText(observed.sku, order.product.sku) &&
          equalText(observed.variant, target.variant) &&
          observed.quantity === target.quantity &&
          equalText(observed.recipientRef, target.recipientRef),
      };
      await tx.orderVerification.upsert({
        where: { orderId },
        create: { orderId, ...result },
        update: result,
      });
      await tx.serviceNotification.create({
        data: {
          orderId,
          recipientId: (
            await tx.order.findUniqueOrThrow({
              where: { id: orderId },
              select: { customer: { select: { userId: true } } },
            })
          ).customer.userId,
          text: result.matches
            ? "Thông tin đơn hàng đã được kiểm chứng."
            : "Phát hiện sai lệch khi kiểm chứng đơn hàng.",
        },
      });
      return { matches: result.matches };
    });
  }

  async correct(user: CurrentUser, orderId: string, dto: OrderDetailsDto) {
    return this.db.transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, AND: [orderScope(user)], status: "CONFIRMED" },
        select: {
          id: true,
          variant: true,
          quantity: true,
          recipientRef: true,
          corrections: {
            where: { status: "PENDING" },
            select: { id: true },
            take: 1,
          },
        },
      });
      if (!order)
        throw new NotFoundException("Đơn không khả dụng để điều chỉnh");
      await tx.order.serializeWrite({ id: orderId });
      if (order.corrections.length)
        throw new ConflictException("Đơn đã có yêu cầu đang chờ");
      const desired = details(dto);
      const current = expected(order);
      if (
        desired.quantity === current.quantity &&
        equalText(desired.variant, current.variant) &&
        equalText(desired.recipientRef, current.recipientRef)
      ) {
        throw new ConflictException("Thông tin đề xuất trùng với đơn hiện tại");
      }
      return tx.orderCorrection.create({
        data: { orderId, ...desired },
        select: { id: true },
      });
    });
  }

  async review(user: CurrentUser, id: string, decision: ReviewDto["decision"]) {
    await this.db.transaction(async (tx) => {
      const request = await tx.orderCorrection.findFirst({
        where: {
          id,
          status: "PENDING",
          order: { AND: [orderScope(user)], status: "CONFIRMED" },
        },
        select: {
          orderId: true,
          variant: true,
          quantity: true,
          recipientRef: true,
          order: { select: { customer: { select: { userId: true } } } },
        },
      });
      if (!request) throw new NotFoundException("Yêu cầu không khả dụng");
      const result = await tx.orderCorrection.updateMany({
        where: { id, status: "PENDING" },
        data: { status: decision },
      });
      if (!result.count) throw new ConflictException("Yêu cầu đã được xử lý");
      if (decision === "APPROVED") {
        await tx.order.update({
          where: { id: request.orderId },
          data: {
            variant: request.variant,
            quantity: request.quantity,
            recipientRef: request.recipientRef,
          },
        });
        await tx.orderVerification.updateMany({
          where: { orderId: request.orderId },
          data: { valid: false },
        });
      }
      await tx.serviceNotification.create({
        data: {
          orderId: request.orderId,
          recipientId: request.order.customer.userId,
          text:
            decision === "APPROVED"
              ? "Yêu cầu điều chỉnh đơn đã được duyệt."
              : "Yêu cầu điều chỉnh đơn đã bị từ chối.",
        },
      });
    });
  }

  async receipt(user: CurrentUser, orderId: string, dto: ReceiptDto) {
    const order = await this.db.order.findFirst({
      where: { id: orderId, AND: [orderScope(user)], status: "DELIVERED" },
      select: { id: true, receipt: { select: { orderId: true } } },
    });
    if (!order) throw new NotFoundException("Đơn chưa khả dụng để xác nhận");
    if (order.receipt)
      throw new ConflictException("Bạn đã gửi kết quả nhận hàng");
    try {
      await this.db.orderReceipt.create({
        data: { orderId, result: dto.result, detail: dto.detail.trim() },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new ConflictException("Bạn đã gửi kết quả nhận hàng");
      }
      throw error;
    }
  }

  async sellers() {
    const sellers = await this.db.seller.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        products: {
          select: {
            orders: {
              select: { status: true, receipt: { select: { result: true } } },
            },
          },
        },
      },
    });
    return sellers.map(({ id, name, products }) => {
      const orders = products
        .flatMap((product) => product.orders)
        .filter((order) => order.status === "DELIVERED");
      const reports = orders.flatMap((order) =>
        order.receipt ? [order.receipt.result] : [],
      );
      const correct = reports.filter((result) => result === "CORRECT").length;
      const wrong = reports.filter((result) => result === "WRONG").length;
      const missing = reports.length - correct - wrong;
      const errorRate = reports.length
        ? (wrong + missing) / reports.length
        : null;
      const risk =
        errorRate === null
          ? "NO_DATA"
          : reports.length < 3
            ? "LOW_SAMPLE"
            : errorRate >= 0.2
              ? "HIGH"
              : errorRate > 0
                ? "WATCH"
                : "LOW";
      return {
        id,
        name,
        delivered: orders.length,
        reported: reports.length,
        correct,
        wrong,
        missing,
        errorRate,
        risk,
      };
    });
  }
}

@ApiTags("rel")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(...business, Role.CUSTOMER)
@Controller("rel")
class RelController {
  constructor(private readonly rel: RelService) {}

  @Get("orders")
  list(@Req() req: AuthenticatedRequest) {
    return this.rel.list(req.user);
  }

  @Roles(...business)
  @Post("orders/:id/verify")
  verify(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: VerificationDto,
  ) {
    return this.rel.verify(req.user, id, body);
  }

  @Roles(Role.CUSTOMER)
  @Post("orders/:id/corrections")
  correct(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: OrderDetailsDto,
  ) {
    return this.rel.correct(req.user, id, body);
  }

  @Roles(...business)
  @Post("corrections/:id/review")
  review(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: ReviewDto,
  ) {
    return this.rel.review(req.user, id, body.decision);
  }

  @Roles(Role.CUSTOMER)
  @Post("orders/:id/receipt")
  receipt(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: ReceiptDto,
  ) {
    return this.rel.receipt(req.user, id, body);
  }

  @Roles(Role.ADMIN, Role.MANAGER)
  @Get("sellers")
  sellers() {
    return this.rel.sellers();
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [RelController],
  providers: [RelService],
})
export class RELModule {}
