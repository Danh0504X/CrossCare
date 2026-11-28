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
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import {
  FeedbackCategory,
  Prisma,
  Role,
  SurveyKind,
} from "../../../generated/prisma/client";
import type {
  AuthenticatedRequest,
  CurrentUser,
} from "../../common/request-user";
import { Database, DatabaseModule } from "../../database/database.module";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";
import { orderScope } from "../orders/orders.module";
import { mean, questions } from "./questionnaire";

const managers = [Role.ADMIN, Role.MANAGER] as const;
const staff = [...managers, Role.SUPPORT_STAFF] as const;

class SurveyDto {
  @IsEnum(SurveyKind) kind!: SurveyKind;
  @IsOptional() @IsString() @Matches(/\S/) @MaxLength(80) contextId?: string;
  @IsInt() @Min(1) @Max(5) satisfaction!: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) effort?: number;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(25)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(5, { each: true })
  answers?: number[];
}

class SurveySettingDto {
  @IsBoolean() active!: boolean;
}

class FeedbackDto {
  @IsOptional() @IsString() @Matches(/\S/) @MaxLength(80) orderId?: string;
  @IsString() @Matches(/\S/) @MaxLength(120) subject!: string;
  @IsString() @Matches(/\S/) @MaxLength(2000) detail!: string;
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

function feedbackScope(user: CurrentUser): Prisma.ServiceFeedbackWhereInput {
  if (user.role === Role.CUSTOMER) return { userId: user.id };
  if (user.role === Role.SUPPORT_STAFF) return { order: orderScope(user) };
  return {};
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
        select: { id: true, subject: true },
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
          createdAt: true,
        },
      }),
    ]);
    return { settings, questions, orders, tickets, responses };
  }

  async submit(user: CurrentUser, dto: SurveyDto) {
    const { kind, contextId, effort, answers, satisfaction } = dto;
    if (
      kind === "QUALITY"
        ? contextId != null ||
          effort != null ||
          answers?.length !== questions.length
        : !contextId ||
          answers != null ||
          (kind === "SUPPORT") !== (effort != null)
    ) {
      throw new BadRequestException(
        "Nội dung khảo sát không phù hợp với ngữ cảnh",
      );
    }
    try {
      return await this.db.$transaction(async (tx) => {
        const setting = await tx.surveySetting.findUnique({
          where: { kind },
          select: { active: true },
        });
        if (!setting?.active) throw new ConflictException("Khảo sát đang đóng");
        if (
          kind === "PURCHASE" &&
          !(await tx.order.findFirst({
            where: {
              id: contextId!,
              status: "DELIVERED",
              customer: { userId: user.id },
            },
            select: { id: true },
          }))
        ) {
          throw new NotFoundException(
            "Không tìm thấy đơn đã giao trong phạm vi",
          );
        }
        if (
          kind === "SUPPORT" &&
          !(await tx.supportTicket.findFirst({
            where: {
              id: contextId!,
              status: "RESOLVED",
              order: { customer: { userId: user.id } },
            },
            select: { id: true },
          }))
        ) {
          throw new NotFoundException(
            "Không tìm thấy hồ sơ hỗ trợ đã hoàn tất trong phạm vi",
          );
        }
        return tx.surveyResponse.create({
          data: {
            userId: user.id,
            kind,
            contextKey: contextId ?? "GENERAL",
            satisfaction,
            effort: effort ?? null,
            answers: answers ?? Prisma.DbNull,
            orderId: kind === "PURCHASE" ? contextId : null,
            ticketId: kind === "SUPPORT" ? contextId : null,
          },
          select: { id: true },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      )
        throw new ConflictException("Bạn đã gửi khảo sát này");
      throw error;
    }
  }

  async summary() {
    const [settings, responses, categories] = await Promise.all([
      this.db.surveySetting.findMany({ orderBy: { kind: "asc" } }),
      this.db.surveyResponse.findMany({
        select: { kind: true, satisfaction: true, effort: true, answers: true },
      }),
      this.db.serviceFeedback.groupBy({
        by: ["category"],
        _count: { _all: true },
      }),
    ]);
    const quality = responses.filter((row) => row.kind === "QUALITY");
    const interactions = responses.filter((row) => row.kind !== "QUALITY");
    const effort = responses.flatMap((row) =>
      row.kind === "SUPPORT" && row.effort !== null ? [row.effort] : [],
    );
    return {
      settings,
      responses: responses.length,
      satisfactionMean: mean(responses.map((row) => row.satisfaction)),
      csat: interactions.length
        ? interactions.filter((row) => row.satisfaction >= 4).length /
          interactions.length
        : null,
      csatCount: interactions.length,
      ces: mean(effort),
      cesCount: effort.length,
      overall: mean(quality.map((row) => row.satisfaction)),
      overallCount: quality.length,
      variables: questions.map((question, index) => {
        const scores = quality.flatMap((row) =>
          Array.isArray(row.answers) && typeof row.answers[index] === "number"
            ? [row.answers[index]]
            : [],
        );
        return { ...question, mean: mean(scores), count: scores.length };
      }),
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
        category: true,
        reply: true,
        taskTitle: true,
        outcome: true,
        createdAt: true,
      },
    });
  }

  async sendFeedback(user: CurrentUser, dto: FeedbackDto) {
    if (
      dto.orderId &&
      !(await this.db.order.findFirst({
        where: { id: dto.orderId, ...orderScope(user) },
        select: { id: true },
      }))
    ) {
      throw new NotFoundException("Không tìm thấy đơn trong phạm vi");
    }
    return this.db.serviceFeedback.create({
      data: {
        userId: user.id,
        orderId: dto.orderId ?? null,
        subject: dto.subject.trim(),
        detail: dto.detail.trim(),
      },
      select: { id: true },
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

  @Roles(...managers)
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

  @Roles(...staff)
  @Post("feedback/:id/classify")
  classify(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: ClassifyDto,
  ) {
    return this.cs.classify(req.user, id, dto);
  }

  @Roles(...staff)
  @Post("feedback/:id/task")
  task(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: TaskDto,
  ) {
    return this.cs.task(req.user, id, dto);
  }

  @Roles(...staff)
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
