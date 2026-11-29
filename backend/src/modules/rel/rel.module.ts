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
import {
  ReceiptResult,
  Role,
  TicketIncident,
  type VerificationSnapshot,
} from "../../database/models";
import type {
  AuthenticatedRequest,
  CurrentUser,
} from "../../common/request-user";
import {
  Database,
  DatabaseModule,
  type TransactionStore,
} from "../../database/database.module";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";
import { orderScope } from "../orders/orders.module";

// ADMIN-01: Admin oversees business data read-only; Manager approves and operates.
const business = [Role.ADMIN, Role.MANAGER, Role.SUPPORT_STAFF] as const;
const operators = [Role.MANAGER, Role.SUPPORT_STAFF] as const;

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

async function supportRecipients(
  tx: TransactionStore,
  supportId: string | null,
) {
  return tx.user.findMany({
    where: {
      isActive: true,
      OR: [{ role: Role.MANAGER }, { id: supportId, role: Role.SUPPORT_STAFF }],
    },
    select: { id: true },
  });
}

function createSupportTicket(
  tx: TransactionStore,
  order: { id: string; supportId: string | null },
  authorId: string,
  subject: string,
  text: string,
  incident: TicketIncident,
) {
  return tx.supportTicket.create({
    data: {
      orderId: order.id,
      assigneeId: order.supportId,
      subject,
      incident,
      messages: { create: { authorId, text } },
    },
    select: { id: true },
  });
}

const previousVerification = {
  sku: true,
  variant: true,
  quantity: true,
  recipientRef: true,
  matches: true,
  valid: true,
  checkedAt: true,
  alertActive: true,
  alertTicketId: true,
  history: true,
} as const;

function verificationSnapshot({
  sku,
  variant,
  quantity,
  recipientRef,
  matches,
  checkedAt,
}: VerificationSnapshot): VerificationSnapshot {
  return { sku, variant, quantity, recipientRef, matches, checkedAt };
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
            ...(user.role !== Role.CUSTOMER
              ? { alertActive: true, alertTicketId: true, history: true }
              : {}),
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
        receipt: {
          select: {
            result: true,
            detail: true,
            reviewStatus: true,
            reviewedAt: true,
            ticketId: true,
          },
        },
      },
    });
    return rows.map((row) => ({ ...row, ...expected(row) }));
  }

  async verify(user: CurrentUser, orderId: string, dto: VerificationDto) {
    return this.db.transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, AND: [orderScope(user)], status: "CONFIRMED" },
        select: {
          ...orderFields,
          supportId: true,
          logisticsId: true,
          customer: { select: { userId: true } },
          verification: { select: previousVerification },
        },
      });
      if (!order)
        throw new NotFoundException("Đơn không khả dụng để kiểm chứng");
      await tx.order.serializeWrite({ id: orderId });
      const target = expected(order);
      const observed = { ...details(dto), sku: dto.sku.trim() };
      const differences = [
        !equalText(observed.sku, order.product.sku) && "SKU",
        !equalText(observed.variant, target.variant) && "Biến thể",
        observed.quantity !== target.quantity && "Số lượng",
        !equalText(observed.recipientRef, target.recipientRef) && "Mã nhận",
      ].filter((field): field is string => Boolean(field));
      const snapshot = {
        ...observed,
        checkedAt: new Date(),
        matches: differences.length === 0,
      };
      const previous = order.verification;
      const result = {
        ...snapshot,
        valid: true,
        alertActive: !snapshot.matches,
        alertTicketId:
          previous?.alertActive && !snapshot.matches
            ? previous.alertTicketId
            : null,
        history: [
          ...(previous?.history ??
            (previous ? [verificationSnapshot(previous)] : [])),
          { ...snapshot, differences },
        ],
      };
      await tx.orderVerification.upsert({
        where: { orderId },
        create: { orderId, ...result },
        update: result,
      });
      if (result.alertActive && !previous?.alertActive) {
        const recipients = await supportRecipients(tx, order.supportId);
        const logistics =
          order.logisticsId &&
          (await tx.user.findFirst({
            where: {
              id: order.logisticsId,
              role: Role.LOGISTICS_PARTNER,
              isActive: true,
            },
            select: { id: true },
          }));
        const notices = recipients.map(({ id: recipientId }) => ({
          orderId,
          recipientId,
          relDestination: "VERIFICATION",
          text: "Phát hiện sai lệch khi kiểm chứng đơn hàng.",
        }));
        if (logistics)
          notices.push({
            orderId,
            recipientId: logistics.id,
            relDestination: "HANDOFF",
            text: "Đơn chưa đủ điều kiện bàn giao vận chuyển.",
          });
        if (notices.length)
          await tx.serviceNotification.createMany({ data: notices });
      } else if (result.matches && (!previous?.matches || !previous.valid)) {
        await tx.serviceNotification.create({
          data: {
            orderId,
            recipientId: order.customer.userId,
            text: "Thông tin đơn hàng đã được kiểm chứng.",
          },
        });
      }
      return { matches: result.matches };
    });
  }

  async convertVerification(user: CurrentUser, orderId: string) {
    return this.db.transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, status: "CONFIRMED", AND: [orderScope(user)] },
        select: {
          id: true,
          supportId: true,
          verification: { select: { alertActive: true, alertTicketId: true } },
        },
      });
      if (!order?.verification?.alertActive)
        throw new NotFoundException("Cảnh báo kiểm chứng không còn khả dụng");
      await tx.order.serializeWrite({ id: orderId });
      if (order.verification.alertTicketId)
        return { id: order.verification.alertTicketId };
      const ticket = await createSupportTicket(
        tx,
        order,
        user.id,
        "Hỗ trợ sai lệch trước vận chuyển",
        "Hồ sơ được mở từ cảnh báo kiểm chứng trước vận chuyển.",
        TicketIncident.VERIFICATION,
      );
      await tx.orderVerification.update({
        where: { orderId },
        data: { alertTicketId: ticket.id },
      });
      return ticket;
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
    return this.db.transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, AND: [orderScope(user)], status: "DELIVERED" },
        select: {
          id: true,
          supportId: true,
          receipt: {
            select: {
              result: true,
              detail: true,
              ticketId: true,
              reviewStatus: true,
            },
          },
        },
      });
      if (!order) throw new NotFoundException("Đơn chưa khả dụng để xác nhận");
      await tx.order.serializeWrite({ id: orderId });
      const detail = dto.detail.trim();
      if (order.receipt) {
        if (
          order.receipt.result === dto.result &&
          order.receipt.detail === detail
        )
          return {
            ticketId: order.receipt.ticketId ?? null,
            reviewStatus: order.receipt.reviewStatus ?? null,
          };
        throw new ConflictException("Bạn đã gửi kết quả nhận hàng");
      }
      const issue = dto.result !== ReceiptResult.CORRECT;
      const subject =
        dto.result === ReceiptResult.WRONG
          ? "Khách báo nhận sai hàng"
          : "Khách báo nhận thiếu hàng";
      const candidates =
        issue && detail
          ? await tx.supportTicket.findMany({
              where: {
                orderId,
                subject,
                status: "OPEN",
                messages: { some: { authorId: user.id, text: detail } },
              },
              select: { id: true, assigneeId: true },
              take: 2,
            })
          : [];
      const existing = candidates.length === 1 ? candidates[0] : undefined;
      const ticket = issue
        ? (existing ??
          (await createSupportTicket(
            tx,
            order,
            user.id,
            subject,
            detail || subject,
            TicketIncident.RECEIPT,
          )))
        : null;
      if (existing)
        await tx.supportTicket.updateMany({
          where: { id: existing.id, incident: null },
          data: { incident: TicketIncident.RECEIPT },
        });
      const state = {
        ticketId: ticket?.id ?? null,
        reviewStatus: issue ? "PENDING" : null,
      };
      await tx.orderReceipt.create({
        data: { orderId, result: dto.result, detail, ...state },
      });
      if (ticket) {
        const recipients = await supportRecipients(
          tx,
          existing ? existing.assigneeId : order.supportId,
        );
        await tx.serviceNotification.createMany({
          data: [
            ...recipients.map(({ id: recipientId }) => ({
              orderId,
              recipientId,
              ticketId: ticket.id,
              text: subject + ". Hồ sơ đang chờ xác minh.",
            })),
            {
              orderId,
              recipientId: user.id,
              ticketId: ticket.id,
              text: "Đã tiếp nhận phản ánh của bạn. Theo dõi tiến độ tại hồ sơ hỗ trợ.",
            },
          ],
        });
      }
      return state;
    });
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
              select: {
                status: true,
                receipt: { select: { result: true, reviewStatus: true } },
              },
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
        order.receipt &&
        (order.receipt.result === "CORRECT" ||
          order.receipt.reviewStatus === "VERIFIED")
          ? [order.receipt.result]
          : [],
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

  @Roles(...operators)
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

  @Roles(...operators)
  @Post("orders/:id/verification-ticket")
  convertVerification(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
  ) {
    return this.rel.convertVerification(req.user, id);
  }

  @Roles(...operators)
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
