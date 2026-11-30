import {
  BadRequestException,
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
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { FeedbackCategory, Role, SurveyKind } from "../../database/models";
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
import {
  activeQuestionnaire,
  questionnaireInfo,
  summarizeSurveys,
  validateAnswers,
} from "./questionnaire";

// ADMIN-01: Admin oversees business data read-only; Manager approves and operates.
const managers = [Role.ADMIN, Role.MANAGER] as const;
const staff = [...managers, Role.SUPPORT_STAFF] as const;
const operators = [Role.MANAGER, Role.SUPPORT_STAFF] as const;

class SurveyDto {
  @IsEnum(SurveyKind) kind!: SurveyKind;
  @IsOptional() @IsString() @Matches(/\S/) @MaxLength(80) contextId?: string;
  @IsInt() @Min(1) @Max(5) satisfaction!: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) effort?: number;
  /** Scores keyed by research-variable code, e.g. { "SEC2": 4 }. */
  @IsOptional() @IsObject() answers?: Record<string, unknown>;
  @IsOptional() @IsString() @MaxLength(40) questionnaireVersion?: string;
}

class SurveySettingDto {
  @IsBoolean() active!: boolean;
}

class FeedbackDto {
  @IsOptional() @IsString() @Matches(/\S/) @MaxLength(80) orderId?: string;
  @IsString() @Matches(/\S/) @MaxLength(120) subject!: string;
  @IsString() @Matches(/\S/) @MaxLength(2000) detail!: string;
  @IsOptional() @IsBoolean() needsReview?: boolean;
}

class ClassifyDto {
  @IsEnum(FeedbackCategory) category!: FeedbackCategory;
  @IsString() @Matches(/\S/) @MaxLength(1000) reply!: string;
}

class TaskDto {
  @IsString() @Matches(/\S/) @MaxLength(120) title!: string;
}

class OutcomeDto {
  @IsString() @Matches(/\S/) @MaxLength(1000) outcome!: string;
}

function feedbackScope(user: CurrentUser): Record<string, unknown> {
  if (user.role === Role.CUSTOMER) return { userId: user.id };
  if (user.role === Role.SUPPORT_STAFF) return { order: orderScope(user) };
  return {};
}

async function notifyFeedbackReview(
  tx: TransactionStore,
  feedbackId: string,
  orderId: string | null,
  supportId: string | null,
) {
  const recipients = await tx.user.findMany({
    where: {
      isActive: true,
      OR: [{ role: Role.MANAGER }, { id: supportId, role: Role.SUPPORT_STAFF }],
    },
    select: { id: true },
  });
  if (recipients.length)
    await tx.serviceNotification.createMany({
      data: recipients.map(({ id: recipientId }) => ({
        recipientId,
        orderId,
        feedbackId,
        text: "Có phản hồi dịch vụ cần xem xét.",
      })),
    });
}

@Injectable()
class CsService {
  constructor(private readonly db: Database) {}

  async surveys(user: CurrentUser) {
    const [settings, orders, tickets, responses] = await Promise.all([
      this.db.surveySetting.findMany({ orderBy: { kind: "asc" } }),
      this.db.order.findMany({
        where: { customer: { userId: user.id } },
        select: { id: true, status: true },
      }),
      this.db.supportTicket.findMany({
        where: { status: "RESOLVED", order: { customer: { userId: user.id } } },
        select: { id: true, subject: true, orderId: true },
      }),
      this.db.surveyResponse.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          kind: true,
          orderId: true,
          ticketId: true,
          satisfaction: true,
          effort: true,
          questionnaireVersion: true,
          createdAt: true,
        },
      }),
    ]);
    return {
      settings,
      questionnaire: questionnaireInfo(),
      questions: activeQuestionnaire.items,
      orders,
      tickets,
      responses,
    };
  }

  async submit(user: CurrentUser, dto: SurveyDto) {
    const { kind, contextId, effort, answers, satisfaction } = dto;
    if (
      kind === "QUALITY"
        ? contextId != null || effort != null || answers == null
        : !contextId ||
          answers != null ||
          dto.questionnaireVersion != null ||
          (kind === "SUPPORT") !== (effort != null)
    ) {
      throw new BadRequestException(
        "Nội dung khảo sát không phù hợp với ngữ cảnh",
      );
    }
    if (kind === "QUALITY") {
      if (
        dto.questionnaireVersion &&
        dto.questionnaireVersion !== activeQuestionnaire.id
      )
        throw new ConflictException(
          "Bảng hỏi đã được cập nhật. Vui lòng tải lại trang.",
        );
      const invalid = validateAnswers(answers!);
      if (invalid) throw new BadRequestException(invalid);
    }
    try {
      return await this.db.transaction(async (tx) => {
        const setting = await tx.surveySetting.findUnique({
          where: { kind },
          select: { active: true },
        });
        if (!setting?.active) throw new ConflictException("Khảo sát đang đóng");
        let contextOrder: { id: string; supportId: string | null } | null =
          null;
        if (kind === "PURCHASE") {
          contextOrder = await tx.order.findFirst({
            where: {
              id: contextId!,
              status: "DELIVERED",
              customer: { userId: user.id },
            },
            select: { id: true, supportId: true },
          });
          if (!contextOrder)
            throw new NotFoundException(
              "Không tìm thấy đơn đã giao trong phạm vi",
            );
        }
        if (kind === "SUPPORT") {
          const ticket = await tx.supportTicket.findFirst({
            where: {
              id: contextId!,
              status: "RESOLVED",
              order: { customer: { userId: user.id } },
            },
            select: { order: { select: { id: true, supportId: true } } },
          });
          if (!ticket)
            throw new NotFoundException(
              "Không tìm thấy hồ sơ hỗ trợ đã hoàn tất trong phạm vi",
            );
          contextOrder = ticket.order;
        }
        const response = await tx.surveyResponse.create({
          data: {
            userId: user.id,
            kind,
            contextKey: contextId ?? "GENERAL",
            satisfaction,
            effort: effort ?? null,
            answers: answers ?? null,
            questionnaireVersion:
              kind === "QUALITY" ? activeQuestionnaire.id : null,
            orderId: kind === "PURCHASE" ? contextId : null,
            ticketId: kind === "SUPPORT" ? contextId : null,
          },
          select: { id: true },
        });
        if (satisfaction <= 2 || (kind === "SUPPORT" && effort! <= 2)) {
          const subject =
            kind === "SUPPORT"
              ? "Khảo sát sau hỗ trợ cần xem xét"
              : kind === "PURCHASE"
                ? "Khảo sát sau mua cần xem xét"
                : "Khảo sát chất lượng cần xem xét";
          const detail = `Hài lòng ${satisfaction}/5${effort == null ? "" : ` · Mức độ dễ xử lý ${effort}/5`}.`;
          const orderId = contextOrder?.id ?? null;
          const feedback = await tx.serviceFeedback.create({
            data: {
              orderId,
              userId: user.id,
              subject,
              detail,
              needsReview: true,
              surveyResponseId: response.id,
            },
            select: { id: true },
          });
          await notifyFeedbackReview(
            tx,
            feedback.id,
            orderId,
            contextOrder?.supportId ?? null,
          );
        }
        return response;
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      )
        throw new ConflictException("Bạn đã gửi khảo sát này");
      throw error;
    }
  }

  async summary() {
    const [settings, responses, categories] = await Promise.all([
      this.db.surveySetting.findMany({ orderBy: { kind: "asc" } }),
      this.db.surveyResponse.findMany({
        select: {
          kind: true,
          satisfaction: true,
          effort: true,
          answers: true,
          questionnaireVersion: true,
        },
      }),
      this.db.serviceFeedback.groupBy({
        by: ["category"],
        _count: { _all: true },
      }),
    ]);
    return {
      settings,
      ...summarizeSurveys(responses),
      categories: categories.map((row) => ({
        category: row.category,
        count: row._count._all,
      })),
    };
  }

  async setSurvey(kind: string, active: boolean) {
    if (!Object.values(SurveyKind).includes(kind as SurveyKind))
      throw new NotFoundException("Không tìm thấy khảo sát");
    await this.db.surveySetting.update({
      where: { kind: kind as SurveyKind },
      data: { active },
    });
  }

  feedback(user: CurrentUser) {
    return this.db.serviceFeedback.findMany({
      where: feedbackScope(user),
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        orderId: true,
        subject: true,
        detail: true,
        needsReview: true,
        surveyResponseId: true,
        category: true,
        reply: true,
        taskTitle: true,
        outcome: true,
        createdAt: true,
      },
    });
  }

  async sendFeedback(user: CurrentUser, dto: FeedbackDto) {
    return this.db.transaction(async (tx) => {
      const order = dto.orderId
        ? await tx.order.findFirst({
            where: { id: dto.orderId, ...orderScope(user) },
            select: { supportId: true },
          })
        : null;
      if (dto.orderId && !order)
        throw new NotFoundException("Không tìm thấy đơn trong phạm vi");
      const data = {
        userId: user.id,
        orderId: dto.orderId ?? null,
        subject: dto.subject.trim(),
        detail: dto.detail.trim(),
        needsReview: dto.needsReview ?? false,
      };
      if (data.needsReview) {
        await tx.user.serializeWrite({ id: user.id });
        const existing = await tx.serviceFeedback.findFirst({
          where: { ...data, surveyResponseId: null, outcome: null },
          select: { id: true },
        });
        if (existing) return existing;
      }
      const feedback = await tx.serviceFeedback.create({
        data,
        select: { id: true },
      });
      if (data.needsReview)
        await notifyFeedbackReview(
          tx,
          feedback.id,
          data.orderId,
          order?.supportId ?? null,
        );
      return feedback;
    });
  }

  async classify(user: CurrentUser, id: string, dto: ClassifyDto) {
    const updated = await this.db.serviceFeedback.updateMany({
      where: { id, AND: [feedbackScope(user)], outcome: null },
      data: { category: dto.category, reply: dto.reply.trim() },
    });
    if (!updated.count)
      throw new NotFoundException("Góp ý không khả dụng để phân loại");
  }

  async task(user: CurrentUser, id: string, dto: TaskDto) {
    const updated = await this.db.serviceFeedback.updateMany({
      where: {
        id,
        AND: [feedbackScope(user)],
        category: { not: null },
        taskTitle: null,
      },
      data: { taskTitle: dto.title.trim() },
    });
    if (!updated.count)
      throw new ConflictException(
        "Góp ý cần được phân loại và chưa có nhiệm vụ",
      );
  }

  async complete(user: CurrentUser, id: string, dto: OutcomeDto) {
    const updated = await this.db.serviceFeedback.updateMany({
      where: {
        id,
        AND: [feedbackScope(user)],
        taskTitle: { not: null },
        outcome: null,
      },
      data: { outcome: dto.outcome.trim() },
    });
    if (!updated.count)
      throw new ConflictException("Không có nhiệm vụ khả dụng để hoàn tất");
  }
}

@ApiTags("cs")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(...staff, Role.CUSTOMER)
@Controller("cs")
class CsController {
  constructor(private readonly cs: CsService) {}

  @Roles(Role.CUSTOMER)
  @Get("surveys")
  surveys(@Req() req: AuthenticatedRequest) {
    return this.cs.surveys(req.user);
  }

  @Roles(Role.CUSTOMER)
  @Post("surveys")
  submit(@Req() req: AuthenticatedRequest, @Body() dto: SurveyDto) {
    return this.cs.submit(req.user, dto);
  }

  @Roles(...managers)
  @Get("summary")
  summary() {
    return this.cs.summary();
  }

  @Roles(Role.ADMIN)
  @Post("settings/:kind")
  setting(@Param("kind") kind: string, @Body() dto: SurveySettingDto) {
    return this.cs.setSurvey(kind, dto.active);
  }

  @Get("feedback")
  feedback(@Req() req: AuthenticatedRequest) {
    return this.cs.feedback(req.user);
  }

  @Roles(Role.CUSTOMER)
  @Post("feedback")
  send(@Req() req: AuthenticatedRequest, @Body() dto: FeedbackDto) {
    return this.cs.sendFeedback(req.user, dto);
  }

  @Roles(...operators)
  @Post("feedback/:id/classify")
  classify(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: ClassifyDto,
  ) {
    return this.cs.classify(req.user, id, dto);
  }

  @Roles(...operators)
  @Post("feedback/:id/task")
  task(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: TaskDto,
  ) {
    return this.cs.task(req.user, id, dto);
  }

  @Roles(...operators)
  @Post("feedback/:id/complete")
  complete(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: OutcomeDto,
  ) {
    return this.cs.complete(req.user, id, dto);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [CsService],
  controllers: [CsController],
})
export class CSModule {}
