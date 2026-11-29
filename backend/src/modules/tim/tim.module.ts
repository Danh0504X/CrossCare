import {
  Body,
  ConflictException,
  Controller,
  Get,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  OnApplicationBootstrap,
  OnModuleDestroy,
  Param,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";
import { DeliveryMethod, OrderStatus, Role } from "../../database/models";
import type {
  AuthenticatedRequest,
  CurrentUser,
} from "../../common/request-user";
import { Database, DatabaseModule } from "../../database/database.module";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";
import { orderScope } from "../orders/orders.module";
import { hasDeliveryRisk, updateDeliveryAlert } from "../res/delivery-delay";
import { notifyStaff } from "../../shared/notifications/notify";
import {
  dayMs,
  firstCommitment,
  loadShippingOptions,
} from "./shipping-options";

const day = dayMs;

class EventDto {
  @IsEnum(OrderStatus)
  status!: OrderStatus;

  @IsString()
  @Matches(/\S/)
  @MaxLength(500)
  detail!: string;
}

class DateDto {
  @IsDateString({ strict: true })
  date!: string;
}

class MethodDto {
  @IsEnum(DeliveryMethod)
  method!: DeliveryMethod;
}

class ReviewDto {
  @IsIn(["APPROVED", "REJECTED"])
  decision!: "APPROVED" | "REJECTED";
}

@Injectable()
export class TimService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(TimService.name);
  private timer?: ReturnType<typeof setInterval>;
  private scan?: Promise<void>;

  constructor(private readonly db: Database) {}

  onApplicationBootstrap() {
    this.timer = setInterval(() => {
      if (this.scan) return;
      this.scan = this.checkInTransitDelays()
        .catch((error: unknown) =>
          this.logger.error("Không thể quét nguy cơ giao trễ", error),
        )
        .finally(() => {
          this.scan = undefined;
        });
    }, 60_000);
    this.timer.unref();
  }

  async onModuleDestroy() {
    clearInterval(this.timer);
    await this.scan;
  }

  async checkInTransitDelays(now = Date.now()) {
    const orders = await this.db.order.findMany({
      where: { status: OrderStatus.IN_TRANSIT },
      select: {
        id: true,
        status: true,
        estimatedDeliveryAt: true,
        neededBy: true,
        delayAlertActive: true,
      },
    });
    for (const order of orders) {
      if (hasDeliveryRisk(order, now) === Boolean(order.delayAlertActive))
        continue;
      try {
        await this.db.transaction(async (tx) => {
          await tx.order.serializeWrite({ id: order.id });
          await updateDeliveryAlert(tx, order.id, now);
        });
      } catch (error) {
        this.logger.error(
          "Không thể cập nhật cảnh báo cho đơn " + order.id,
          error,
        );
      }
    }
  }

  async list(user: CurrentUser) {
    const orders = await this.db.order.findMany({
      where: orderScope(user),
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        status: true,
        createdAt: true,
        estimatedDeliveryAt: true,
        deliveredAt: true,
        neededBy: true,
        deliveryMethod: true,
        shipmentEvents: {
          orderBy: [{ occurredAt: "asc" }, { id: "asc" }],
          select: { id: true, status: true, detail: true, occurredAt: true },
        },
        deliveryRequests: {
          orderBy: [{ createdAt: "desc" }, { id: "asc" }],
          select: { id: true, method: true, status: true, createdAt: true },
        },
      },
    });
    const now = Date.now();
    return {
      options: await loadShippingOptions(this.db),
      orders: orders.map((order) => {
        const lastEvent =
          order.shipmentEvents.at(-1)?.occurredAt ?? order.createdAt;
        return {
          ...order,
          lateRisk: hasDeliveryRisk(order, now),
          stalled:
            order.status === OrderStatus.IN_TRANSIT &&
            now - lastEvent.getTime() >= 2 * day,
        };
      }),
    };
  }

  async setDate(
    user: CurrentUser,
    id: string,
    field: "neededBy" | "estimatedDeliveryAt",
    date: string,
  ) {
    await this.db.transaction(async (tx) => {
      const where = {
        id,
        AND: [orderScope(user)],
        status: { not: OrderStatus.DELIVERED },
      };
      const previous = await tx.order.findFirst({
        where,
        select: { estimatedDeliveryAt: true, committedDeliveryAt: true },
      });
      if (!previous)
        throw new NotFoundException("Đơn không khả dụng để cập nhật");
      await tx.order.serializeWrite({ id });
      const value = new Date(date);
      const result = await tx.order.updateMany({
        where,
        data: {
          [field]: value,
          ...(field === "estimatedDeliveryAt"
            ? firstCommitment(previous, value)
            : {}),
        },
      });
      if (!result.count)
        throw new NotFoundException("Đơn không khả dụng để cập nhật");
      await updateDeliveryAlert(tx, id, Date.now());
    });
  }

  async addEvent(user: CurrentUser, id: string, dto: EventDto) {
    await this.db.transaction(async (tx) => {
      const allowed: OrderStatus[] =
        dto.status === OrderStatus.CONFIRMED
          ? [OrderStatus.CONFIRMED]
          : [OrderStatus.CONFIRMED, OrderStatus.IN_TRANSIT];
      const result = await tx.order.updateMany({
        where: {
          id,
          AND: [
            orderScope(user),
            ...(dto.status === OrderStatus.CONFIRMED
              ? []
              : [
                  {
                    OR: [
                      { status: OrderStatus.IN_TRANSIT },
                      {
                        status: OrderStatus.CONFIRMED,
                        corrections: { none: { status: "PENDING" as const } },
                        verification: { valid: true, matches: true },
                      },
                    ],
                  },
                ]),
          ],
          status: { in: allowed },
        },
        data: {
          status: dto.status,
          ...(dto.status === OrderStatus.DELIVERED
            ? { deliveredAt: new Date() }
            : {}),
        },
      });
      if (!result.count) {
        const blocked =
          dto.status !== OrderStatus.CONFIRMED &&
          (await tx.order.findFirst({
            where: { id, AND: [orderScope(user)], status: "CONFIRMED" },
            select: { id: true },
          }));
        if (blocked)
          throw new ConflictException(
            "Cần xử lý yêu cầu điều chỉnh và kiểm chứng đơn khớp trước khi vận chuyển",
          );
        throw new NotFoundException("Đơn không khả dụng cho mốc này");
      }
      await tx.shipmentEvent.create({
        data: { orderId: id, status: dto.status, detail: dto.detail.trim() },
      });
      await updateDeliveryAlert(tx, id, Date.now());
      if (dto.status === OrderStatus.DELIVERED) {
        await tx.deliveryRequest.updateMany({
          where: { orderId: id, status: "PENDING" },
          data: { status: "REJECTED" },
        });
        const setting = await tx.surveySetting.findUnique({
          where: { kind: "PURCHASE" },
          select: { active: true },
        });
        if (setting?.active) {
          const order = await tx.order.findUnique({
            where: { id },
            select: { customer: { select: { userId: true } } },
          });
          if (!order?.customer)
            throw new NotFoundException("Không tìm thấy khách hàng của đơn");
          await tx.serviceNotification.create({
            data: {
              orderId: id,
              recipientId: order.customer.userId,
              surveyKind: "PURCHASE",
              text: "Đơn hàng đã giao. Mời bạn đánh giá trải nghiệm sau mua.",
            },
          });
        }
      }
    });
  }

  async requestMethod(user: CurrentUser, id: string, method: DeliveryMethod) {
    return this.db.transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: {
          id,
          AND: [orderScope(user)],
          status: { not: OrderStatus.DELIVERED },
        },
        select: {
          deliveryMethod: true,
          logisticsId: true,
          deliveryRequests: {
            where: { status: "PENDING" },
            select: { id: true },
            take: 1,
          },
        },
      });
      if (!order)
        throw new NotFoundException("Đơn không khả dụng để đổi phương thức");
      await tx.order.serializeWrite({ id });
      if (method === order.deliveryMethod || order.deliveryRequests.length)
        throw new ConflictException(
          "Phương thức hiện tại hoặc yêu cầu đang chờ xử lý",
        );
      if (!(await loadShippingOptions(tx))[method].active)
        throw new ConflictException("Phương thức giao nhận đang tạm ngừng");
      const request = await tx.deliveryRequest.create({
        data: { orderId: id, method },
        select: { id: true },
      });
      await notifyStaff(tx, {
        actorId: user.id,
        managers: true,
        logisticsId: order.logisticsId,
        notice: {
          orderId: id,
          shipmentLink: true,
          text: "Có yêu cầu đổi phương thức giao nhận.",
        },
      });
      return request;
    });
  }

  async reviewMethod(
    user: CurrentUser,
    id: string,
    decision: ReviewDto["decision"],
  ) {
    await this.db.transaction(async (tx) => {
      const request = await tx.deliveryRequest.findFirst({
        where: {
          id,
          status: "PENDING",
          order: {
            AND: [orderScope(user)],
            status: { not: OrderStatus.DELIVERED },
          },
        },
        select: { orderId: true, method: true },
      });
      if (!request) throw new NotFoundException("Yêu cầu không khả dụng");
      const option = (await loadShippingOptions(tx))[request.method];
      if (decision === "APPROVED" && !option.active)
        throw new ConflictException("Phương thức giao nhận đang tạm ngừng");
      const updated = await tx.deliveryRequest.updateMany({
        where: { id, status: "PENDING" },
        data: { status: decision },
      });
      if (!updated.count) throw new ConflictException("Yêu cầu đã được xử lý");
      if (decision === "APPROVED") {
        const eta = new Date(Date.now() + option.days * day);
        const previous = await tx.order.findUniqueOrThrow({
          where: { id: request.orderId },
          select: { estimatedDeliveryAt: true, committedDeliveryAt: true },
        });
        await tx.order.update({
          where: { id: request.orderId },
          data: {
            deliveryMethod: request.method,
            estimatedDeliveryAt: eta,
            ...firstCommitment(previous, eta),
          },
        });
        await updateDeliveryAlert(tx, request.orderId, Date.now());
      }
      const order = await tx.order.findUniqueOrThrow({
        where: { id: request.orderId },
        select: { customer: { select: { userId: true } } },
      });
      await tx.serviceNotification.create({
        data: {
          orderId: request.orderId,
          shipmentLink: true,
          recipientId: order.customer.userId,
          text:
            decision === "APPROVED"
              ? "Yêu cầu đổi phương thức giao nhận đã được duyệt."
              : "Yêu cầu đổi phương thức giao nhận đã bị từ chối.",
        },
      });
    });
  }
}

@ApiTags("tim")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Controller("tim")
class TimController {
  constructor(private readonly tim: TimService) {}

  @Get("shipments")
  list(@Req() req: AuthenticatedRequest) {
    return this.tim.list(req.user);
  }

  @Post("shipments/:id/need")
  @Roles(Role.CUSTOMER)
  need(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: DateDto,
  ) {
    return this.tim.setDate(req.user, id, "neededBy", body.date);
  }

  @Post("shipments/:id/eta")
  @Roles(Role.MANAGER, Role.LOGISTICS_PARTNER)
  eta(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: DateDto,
  ) {
    return this.tim.setDate(req.user, id, "estimatedDeliveryAt", body.date);
  }

  @Post("shipments/:id/events")
  @Roles(Role.MANAGER, Role.LOGISTICS_PARTNER)
  event(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: EventDto,
  ) {
    return this.tim.addEvent(req.user, id, body);
  }

  @Post("shipments/:id/requests")
  @Roles(Role.CUSTOMER)
  request(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: MethodDto,
  ) {
    return this.tim.requestMethod(req.user, id, body.method);
  }

  @Post("requests/:id/review")
  @Roles(Role.MANAGER, Role.LOGISTICS_PARTNER)
  review(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: ReviewDto,
  ) {
    return this.tim.reviewMethod(req.user, id, body.decision);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [TimController],
  providers: [TimService],
})
export class TIMModule {}
