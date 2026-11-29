import {
  Body,
  BadRequestException,
  ConflictException,
  Controller,
  Get,
  Header,
  Injectable,
  Module,
  NotFoundException,
  Param,
  PayloadTooLargeException,
  Post,
  Req,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { ApiBearerAuth, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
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
import { notifyStaff } from "../../shared/notifications/notify";
import { imageLimit, inspectImage } from "../ta/image";

const managers = [Role.ADMIN, Role.MANAGER] as const;
const staff = [...managers, Role.SUPPORT_STAFF] as const;
const participants = [...staff, Role.CUSTOMER] as const;
// ADMIN-01: Admin oversees business data read-only; Manager approves and operates.
const operators = [Role.MANAGER, Role.SUPPORT_STAFF] as const;
const writers = [...operators, Role.CUSTOMER] as const;

class MessageDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(2000)
  text!: string;

  @IsOptional()
  @IsBoolean()
  evidence?: boolean;
}

class EvidencePhotoDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  text?: string;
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

class ReceiptReviewDto {
  @IsIn(["VERIFIED", "DISMISSED"])
  decision!: "VERIFIED" | "DISMISSED";

  @IsString()
  @Matches(/\S/)
  @MaxLength(1000)
  note!: string;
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
          incident: "DELAY",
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

  async list(user: CurrentUser) {
    const tickets = await this.db.supportTicket.findMany({
      where: ticketScope(user),
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        orderId: true,
        subject: true,
        status: true,
        createdAt: true,
        order: {
          select: {
            receipt: {
              select: {
                ticketId: true,
                result: true,
                reviewStatus: true,
                reviewedAt: true,
                ...(user.role !== Role.CUSTOMER ? { reviewNote: true } : {}),
              },
            },
          },
        },
        assignee: { select: { id: true, name: true } },
        messages: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: {
            id: true,
            text: true,
            evidence: true,
            imageMime: true,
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
    return tickets.map(({ order, ...ticket }) => ({
      ...ticket,
      receiptReview:
        order.receipt?.ticketId === ticket.id && order.receipt.reviewStatus
          ? order.receipt
          : null,
    }));
  }

  async reviewReceipt(user: CurrentUser, id: string, dto: ReceiptReviewDto) {
    return this.db.transaction(async (tx) => {
      const ticket = await tx.supportTicket.findFirst({
        where: { id, AND: [ticketScope(user)] },
        select: {
          assigneeId: true,
          order: {
            select: {
              ...customerOrder,
              receipt: {
                select: {
                  ticketId: true,
                  result: true,
                  reviewStatus: true,
                  reviewNote: true,
                },
              },
            },
          },
        },
      });
      const receipt = ticket?.order.receipt;
      if (
        !ticket ||
        !receipt ||
        receipt.ticketId !== id ||
        !receipt.reviewStatus ||
        receipt.result === "CORRECT"
      )
        throw new NotFoundException(
          "Không có phản ánh nhận sai hoặc thiếu liên kết với hồ sơ này",
        );
      await tx.supportTicket.serializeWrite({ id });
      const note = dto.note.trim();
      if (receipt.reviewStatus !== "PENDING") {
        if (
          receipt.reviewStatus === dto.decision &&
          receipt.reviewNote === note
        )
          return { reviewStatus: receipt.reviewStatus };
        throw new ConflictException("Phản ánh đã có kết luận xác minh");
      }
      await tx.orderReceipt.update({
        where: { orderId: ticket.order.id },
        data: {
          reviewStatus: dto.decision,
          reviewNote: note,
          reviewedAt: new Date(),
          reviewedById: user.id,
        },
      });
      const recipients = await tx.user.findMany({
        where: {
          id: { not: user.id },
          isActive: true,
          OR: [
            { role: Role.MANAGER },
            { role: Role.SUPPORT_STAFF, AND: [{ id: ticket.assigneeId }] },
          ],
        },
        select: { id: true },
      });
      const text =
        dto.decision === "VERIFIED"
          ? "Đã xác minh sai sót trong phản ánh nhận hàng."
          : "Kết quả kiểm tra chưa xác nhận sai sót trong phản ánh nhận hàng.";
      await tx.serviceNotification.createMany({
        data: [
          ...recipients.map(({ id }) => id),
          ticket.order.customer.userId,
        ].map((recipientId) => ({
          orderId: ticket.order.id,
          recipientId,
          ticketId: id,
          text,
        })),
      });
      return { reviewStatus: dto.decision };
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
      await tx.serviceNotification.create({
        data: {
          orderId,
          ticketId: ticket.id,
          recipientId: order.customer.userId,
          text: "Yêu cầu hỗ trợ đã được ghi nhận: " + dto.subject.trim(),
        },
      });
      await notifyStaff(tx, {
        actorId: user.id,
        managers: true,
        supportId: order.supportId,
        notice: {
          orderId,
          ticketId: ticket.id,
          text: dto.evidence
            ? "Hồ sơ hỗ trợ mới có bằng chứng."
            : "Có hồ sơ hỗ trợ mới.",
        },
      });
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
      await tx.user.serializeWrite({ id: assigneeId });
      const ticket = await tx.supportTicket.findFirst({
        where: { id, AND: [ticketScope(user)], status: { not: "RESOLVED" } },
        select: { orderId: true, assigneeId: true },
      });
      if (!ticket)
        throw new NotFoundException("Không tìm thấy yêu cầu hỗ trợ đang xử lý");
      if (ticket.assigneeId === assigneeId) return;
      await tx.supportTicket.serializeWrite({ id });
      await tx.supportTicket.update({ where: { id }, data: { assigneeId } });
      await notifyStaff(tx, {
        actorId: user.id,
        supportId: assigneeId,
        notice: {
          orderId: ticket.orderId,
          ticketId: id,
          text: "Bạn được phân công một hồ sơ hỗ trợ.",
        },
      });
    });
  }

  uploadEvidence(
    user: CurrentUser,
    id: string,
    dto: EvidencePhotoDto,
    file?: { buffer: Buffer },
  ) {
    if (!file) throw new BadRequestException("Hãy chọn ảnh bằng chứng");
    if (file.buffer.length > imageLimit)
      throw new PayloadTooLargeException("Ảnh bằng chứng tối đa 2 MiB");
    const { mime } = inspectImage(file.buffer);
    return this.message(
      user,
      id,
      { text: dto.text?.trim() || "Ảnh bằng chứng", evidence: true },
      {
        image: Uint8Array.from(file.buffer),
        imageMime: mime,
      },
    );
  }

  async evidenceImage(user: CurrentUser, ticketId: string, messageId: string) {
    const message = await this.db.ticketMessage.findFirst({
      where: {
        id: messageId,
        ticketId,
        ticket: ticketScope(user),
        imageMime: { not: null },
      },
      select: { image: true, imageMime: true },
    });
    if (!message?.image || !message.imageMime)
      throw new NotFoundException("Không tìm thấy ảnh bằng chứng");
    return new StreamableFile(message.image, {
      type: message.imageMime,
      disposition: "inline",
    });
  }

  async message(
    user: CurrentUser,
    id: string,
    dto: MessageDto,
    photo?: { image: Uint8Array; imageMime: string },
  ) {
    await this.db.transaction(async (tx) => {
      const ticket = await tx.supportTicket.findFirst({
        where: { id, AND: [ticketScope(user)], status: { not: "RESOLVED" } },
        select: { assigneeId: true, order: { select: customerOrder } },
      });
      if (!ticket) throw new NotFoundException("Yêu cầu hỗ trợ không khả dụng");
      await tx.supportTicket.serializeWrite({ id });
      await tx.ticketMessage.create({
        data: {
          ticketId: id,
          authorId: user.id,
          text: dto.text.trim(),
          evidence: dto.evidence,
          ...photo,
        },
      });
      const notice = {
        orderId: ticket.order.id,
        ticketId: id,
        text: photo
          ? "Có ảnh bằng chứng mới trong hồ sơ hỗ trợ."
          : dto.evidence
            ? "Có bằng chứng mới trong hồ sơ hỗ trợ."
            : "Có phản hồi mới cho yêu cầu hỗ trợ.",
      };
      if (user.role !== Role.CUSTOMER)
        await tx.serviceNotification.create({
          data: { ...notice, recipientId: ticket.order.customer.userId },
        });
      await notifyStaff(tx, {
        actorId: user.id,
        managers: true,
        supportId: ticket.assigneeId,
        notice,
      });
    });
  }

  async propose(user: CurrentUser, id: string, dto: ProposalDto) {
    return this.db.transaction(async (tx) => {
      const ticket = await tx.supportTicket.findFirst({
        where: { id, AND: [ticketScope(user)], status: "OPEN" },
        select: { orderId: true },
      });
      if (!ticket) throw new NotFoundException("Yêu cầu hỗ trợ không còn mở");
      await tx.supportTicket.serializeWrite({ id });
      const data = {
        ticketId: id,
        kind: dto.kind,
        description: dto.description.trim(),
        costVnd: dto.costVnd,
      };
      const pending = await tx.recoveryOption.findFirst({
        where: { ...data, status: "PROPOSED" },
        select: { id: true },
      });
      if (pending) return pending;
      const option = await tx.recoveryOption.create({
        data,
        select: { id: true },
      });
      await notifyStaff(tx, {
        actorId: user.id,
        managers: true,
        notice: {
          orderId: ticket.orderId,
          ticketId: id,
          text: "Có phương án phục hồi chờ phê duyệt.",
        },
      });
      return option;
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
        select: {
          ticketId: true,
          ticket: { select: { order: { select: customerOrder } } },
        },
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
        await tx.serviceNotification.create({
          data: {
            orderId: option.ticket.order.id,
            ticketId: option.ticketId,
            recipientId: option.ticket.order.customer.userId,
            text: "Có phương án phục hồi dịch vụ để bạn lựa chọn.",
          },
        });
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
        select: {
          ticketId: true,
          ticket: { select: { orderId: true, assigneeId: true } },
        },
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
      await notifyStaff(tx, {
        actorId: user.id,
        managers: true,
        supportId: option.ticket.assigneeId,
        notice: {
          orderId: option.ticket.orderId,
          ticketId: option.ticketId,
          text:
            decision === "ACCEPTED"
              ? "Khách đã chọn phương án phục hồi."
              : "Khách đã từ chối phương án phục hồi.",
        },
      });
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
      const survey = await tx.surveySetting.findUnique({
        where: { kind: "SUPPORT" },
        select: { active: true },
      });
      await tx.serviceNotification.create({
        data: {
          orderId: ticket.order.id,
          recipientId: ticket.order.customer.userId,
          ticketId: id,
          surveyKind: survey?.active ? "SUPPORT" : null,
          text: survey?.active
            ? "Phương án phục hồi đã hoàn tất. Mời bạn đánh giá trải nghiệm sau hỗ trợ."
            : "Phương án phục hồi đã hoàn tất trong môi trường giả lập.",
        },
      });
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

  @Roles(...operators)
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

  @Roles(...writers)
  @Post("orders/:id/tickets")
  open(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: TicketDto,
  ) {
    return this.res.open(req.user, id, body);
  }

  @Roles(...operators)
  @Post("orders/:id/notice")
  notice(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: MessageDto,
  ) {
    return this.res.sendNotice(req.user, id, body.text);
  }

  @Roles(Role.MANAGER)
  @Post("tickets/:id/assignee")
  assign(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: AssignmentDto,
  ) {
    return this.res.assign(req.user, id, body.assigneeId);
  }

  @Roles(...writers)
  @Post("tickets/:id/messages")
  message(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: MessageDto,
  ) {
    return this.res.message(req.user, id, body);
  }

  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FileInterceptor("image", {
      limits: {
        // Leave room for the service's inclusive 2 MiB check.
        fileSize: imageLimit + 1,
        files: 1,
        fields: 1,
        fieldSize: 8000,
        parts: 3,
      },
    }),
  )
  @Roles(...writers)
  @Post("tickets/:id/evidence")
  uploadEvidence(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: EvidencePhotoDto,
    @UploadedFile() file?: { buffer: Buffer },
  ) {
    return this.res.uploadEvidence(req.user, id, body, file);
  }

  @Header("Cache-Control", "private, no-store")
  @Header("X-Content-Type-Options", "nosniff")
  @Get("tickets/:id/messages/:messageId/image")
  evidenceImage(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Param("messageId") messageId: string,
  ) {
    return this.res.evidenceImage(req.user, id, messageId);
  }

  @Roles(...operators)
  @Post("tickets/:id/options")
  propose(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: ProposalDto,
  ) {
    return this.res.propose(req.user, id, body);
  }

  @Roles(Role.MANAGER)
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

  @Roles(...operators)
  @Post("tickets/:id/resolve")
  resolve(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.res.resolve(req.user, id);
  }

  @Roles(...operators)
  @Post("tickets/:id/receipt-review")
  reviewReceipt(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: ReceiptReviewDto,
  ) {
    return this.res.reviewReceipt(req.user, id, body);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ResController],
  providers: [ResService],
})
export class RESModule {}
