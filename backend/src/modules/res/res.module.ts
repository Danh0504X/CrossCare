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
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { RecoveryKind, Role } from "../../database/models";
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
import { hasDeliveryRisk } from "./delivery-delay";

const managers = [Role.ADMIN, Role.MANAGER] as const;
const staff = [...managers, Role.SUPPORT_STAFF] as const;
const participants = [...staff, Role.CUSTOMER] as const;

class MessageDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(2000)
  text!: string;

  @IsOptional()
  @IsBoolean()
  evidence?: boolean;
}

class TicketDto extends MessageDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(120)
  subject!: string;
}

class AssignmentDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  assigneeId!: string;
}

class ProposalDto {
  @IsEnum(RecoveryKind)
  kind!: RecoveryKind;

  @IsString()
  @Matches(/\S/)
  @MaxLength(1000)
  description!: string;

  @IsInt()
  @Min(0)
  @Max(2000000000)
  costVnd!: number;
}

class ReviewDto {
  @IsIn(["APPROVED", "REJECTED"])
  decision!: "APPROVED" | "REJECTED";
}

class SelectionDto {
  @IsIn(["ACCEPTED", "DECLINED"])
  decision!: "ACCEPTED" | "DECLINED";
}

function ticketScope(user: CurrentUser): Record<string, unknown> {
  if (user.role === Role.SUPPORT_STAFF) return { assigneeId: user.id };
  return { order: orderScope(user) };
}

const customerOrder = {
  id: true,
  customer: { select: { userId: true } },
} as const;
type NotificationOrder = { id: string; customer: { userId: string } };

function notify(
  tx: TransactionStore,
  order: NotificationOrder,
  text: string,
  proactive = false,
) {
  return tx.serviceNotification.create({
    data: {
      orderId: order.id,
      recipientId: order.customer.userId,
      text,
      proactive,
    },
  });
}

@Injectable()
class ResService {
  constructor(private readonly db: Database) {}

  delayAlerts(user: CurrentUser) {
    return this.db.order.findMany({
      where: { delayAlertActive: true, AND: [orderScope(user)] },
      orderBy: { id: "asc" },
      select: {
        id: true,
        delayAlertId: true,
        delayTicketId: true,
        estimatedDeliveryAt: true,
        neededBy: true,
      },
    });
  }

  async convertDelayAlert(user: CurrentUser, alertId: string) {
    return this.db.transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: {
          delayAlertId: alertId,
          delayAlertActive: true,
          AND: [orderScope(user)],
        },
        select: {
          id: true,
          delayTicketId: true,
          supportId: true,
          status: true,
          estimatedDeliveryAt: true,
          neededBy: true,
        },
      });
      if (!order || !hasDeliveryRisk(order, Date.now()))
        throw new NotFoundException("Cảnh báo giao trễ không còn khả dụng");
      await tx.order.serializeWrite({ id: order.id });
      if (order.delayTicketId) return { id: order.delayTicketId };
      const ticket = await tx.supportTicket.create({
        data: {
          orderId: order.id,
          assigneeId: order.supportId,
          subject: "Hỗ trợ đơn có nguy cơ giao trễ",
          messages: {
            create: {
              authorId: user.id,
              text: "Hồ sơ được tạo từ cảnh báo giao trễ.",
            },
          },
        },
        select: { id: true },
      });
      await tx.order.update({
        where: { id: order.id },
        data: { delayTicketId: ticket.id },
      });
      return ticket;
    });
  }

  list(user: CurrentUser) {
    return this.db.supportTicket.findMany({
      where: ticketScope(user),
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        orderId: true,
        subject: true,
        status: true,
        createdAt: true,
        assignee: { select: { id: true, name: true } },
        messages: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: {
            id: true,
            text: true,
            evidence: true,
            createdAt: true,
            author: { select: { name: true } },
          },
        },
        options: {
          where:
            user.role === Role.CUSTOMER
              ? { status: { in: ["APPROVED", "ACCEPTED", "DECLINED"] } }
              : {},
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: {
            id: true,
            kind: true,
            status: true,
            costVnd: true,
            description: true,
          },
        },
      },
    });
  }

  assignees() {
    return this.db.user.findMany({
      where: { role: Role.SUPPORT_STAFF, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    });
  }

  async open(user: CurrentUser, orderId: string, dto: TicketDto) {
    return this.db.transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, AND: [orderScope(user)] },
        select: { ...customerOrder, supportId: true },
      });
      if (!order) throw new NotFoundException("Không tìm thấy đơn hàng");
      const ticket = await tx.supportTicket.create({
        data: {
          orderId,
          assigneeId: order.supportId,
          subject: dto.subject.trim(),
          messages: {
            create: {
              authorId: user.id,
              text: dto.text.trim(),
              evidence: dto.evidence,
            },
          },
        },
        select: { id: true },
      });
      await notify(
        tx,
        order,
        "Yêu cầu hỗ trợ đã được ghi nhận: " + dto.subject.trim(),
      );
      return ticket;
    });
  }

  async sendNotice(user: CurrentUser, orderId: string, text: string) {
    const order = await this.db.order.findFirst({
      where: { id: orderId, AND: [orderScope(user)] },
      select: customerOrder,
    });
    if (!order) throw new NotFoundException("Không tìm thấy đơn hàng");
    await notify(this.db, order, text.trim(), true);
  }

  async assign(user: CurrentUser, id: string, assigneeId: string) {
    await this.db.transaction(async (tx) => {
      const agent = await tx.user.findFirst({
        where: { id: assigneeId, role: "SUPPORT_STAFF", isActive: true },
        select: { id: true },
      });
      if (!agent)
        throw new NotFoundException("Nhân viên hỗ trợ không khả dụng");
      const updated = await tx.supportTicket.updateMany({
        where: { id, AND: [ticketScope(user)], status: { not: "RESOLVED" } },
        data: { assigneeId },
      });
      if (!updated.count)
        throw new NotFoundException("Không tìm thấy yêu cầu hỗ trợ đang xử lý");
    });
  }

  async message(user: CurrentUser, id: string, dto: MessageDto) {
    await this.db.transaction(async (tx) => {
      const ticket = await tx.supportTicket.findFirst({
        where: { id, AND: [ticketScope(user)], status: { not: "RESOLVED" } },
        select: { order: { select: customerOrder } },
      });
      if (!ticket) throw new NotFoundException("Yêu cầu hỗ trợ không khả dụng");
      await tx.ticketMessage.create({
        data: {
          ticketId: id,
          authorId: user.id,
          text: dto.text.trim(),
          evidence: dto.evidence,
        },
      });
      if (user.role !== Role.CUSTOMER)
        await notify(tx, ticket.order, "Có phản hồi mới cho yêu cầu hỗ trợ.");
    });
  }

  async propose(user: CurrentUser, id: string, dto: ProposalDto) {
    return this.db.transaction(async (tx) => {
      const ticket = await tx.supportTicket.findFirst({
        where: { id, AND: [ticketScope(user)], status: "OPEN" },
        select: { id: true },
      });
      if (!ticket) throw new NotFoundException("Yêu cầu hỗ trợ không còn mở");
      return tx.recoveryOption.create({
        data: {
          ticketId: id,
          kind: dto.kind,
          description: dto.description.trim(),
          costVnd: dto.costVnd,
        },
        select: { id: true },
      });
    });
  }

  async review(user: CurrentUser, id: string, decision: ReviewDto["decision"]) {
    await this.db.transaction(async (tx) => {
      const option = await tx.recoveryOption.findFirst({
        where: {
          id,
          status: "PROPOSED",
          ticket: { AND: [ticketScope(user)], status: "OPEN" },
        },
        select: { ticket: { select: { order: { select: customerOrder } } } },
      });
      if (!option)
        throw new NotFoundException("Phương án không khả dụng để duyệt");
      const updated = await tx.recoveryOption.updateMany({
        where: { id, status: "PROPOSED" },
        data: { status: decision },
      });
      if (!updated.count)
        throw new ConflictException("Phương án đã được xử lý");
      if (decision === "APPROVED")
        await notify(
          tx,
          option.ticket.order,
          "Có phương án phục hồi dịch vụ để bạn lựa chọn.",
        );
    });
  }

  async choose(
    user: CurrentUser,
    id: string,
    decision: SelectionDto["decision"],
  ) {
    await this.db.transaction(async (tx) => {
      const option = await tx.recoveryOption.findFirst({
        where: {
          id,
          status: "APPROVED",
          ticket: { AND: [ticketScope(user)], status: "OPEN" },
        },
        select: { ticketId: true },
      });
      if (!option) throw new NotFoundException("Phương án không khả dụng");
      if (decision === "ACCEPTED") {
        const ticket = await tx.supportTicket.updateMany({
          where: { id: option.ticketId, status: "OPEN" },
          data: { status: "ACCEPTED" },
        });
        if (!ticket.count)
          throw new ConflictException(
            "Yêu cầu hỗ trợ đã có phương án được chọn",
          );
      }
      const updated = await tx.recoveryOption.updateMany({
        where: { id, status: "APPROVED" },
        data: { status: decision },
      });
      if (!updated.count)
        throw new ConflictException("Phương án đã được xử lý");
    });
  }

  async resolve(user: CurrentUser, id: string) {
    await this.db.transaction(async (tx) => {
      const ticket = await tx.supportTicket.findFirst({
        where: { id, AND: [ticketScope(user)], status: "ACCEPTED" },
        select: { order: { select: customerOrder } },
      });
      if (!ticket)
        throw new NotFoundException("Chưa có phương án được khách hàng chọn");
      const updated = await tx.supportTicket.updateMany({
        where: { id, status: "ACCEPTED" },
        data: { status: "RESOLVED", resolvedAt: new Date() },
      });
      if (!updated.count)
        throw new ConflictException("Yêu cầu hỗ trợ đã hoàn tất");
      await notify(
        tx,
        ticket.order,
        "Phương án phục hồi đã hoàn tất trong môi trường giả lập.",
      );
    });
  }
}

@ApiTags("res")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(...participants)
@Controller("res")
class ResController {
  constructor(private readonly res: ResService) {}

  @Roles(...staff)
  @Get("delay-alerts")
  delayAlerts(@Req() req: AuthenticatedRequest) {
    return this.res.delayAlerts(req.user);
  }

  @Roles(...staff)
  @Post("delay-alerts/:id/ticket")
  convertDelayAlert(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.res.convertDelayAlert(req.user, id);
  }

  @Get("tickets")
  list(@Req() req: AuthenticatedRequest) {
    return this.res.list(req.user);
  }

  @Roles(...managers)
  @Get("assignees")
  assignees() {
    return this.res.assignees();
  }

  @Post("orders/:id/tickets")
  open(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: TicketDto,
  ) {
    return this.res.open(req.user, id, body);
  }

  @Roles(...staff)
  @Post("orders/:id/notice")
  notice(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: MessageDto,
  ) {
    return this.res.sendNotice(req.user, id, body.text);
  }

  @Roles(...managers)
  @Post("tickets/:id/assignee")
  assign(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: AssignmentDto,
  ) {
    return this.res.assign(req.user, id, body.assigneeId);
  }

  @Post("tickets/:id/messages")
  message(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: MessageDto,
  ) {
    return this.res.message(req.user, id, body);
  }

  @Roles(...staff)
  @Post("tickets/:id/options")
  propose(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: ProposalDto,
  ) {
    return this.res.propose(req.user, id, body);
  }

  @Roles(...managers)
  @Post("options/:id/review")
  review(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: ReviewDto,
  ) {
    return this.res.review(req.user, id, body.decision);
  }

  @Roles(Role.CUSTOMER)
  @Post("options/:id/choose")
  choose(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: SelectionDto,
  ) {
    return this.res.choose(req.user, id, body.decision);
  }

  @Roles(...staff)
  @Post("tickets/:id/resolve")
  resolve(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.res.resolve(req.user, id);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ResController],
  providers: [ResService],
})
export class RESModule {}
