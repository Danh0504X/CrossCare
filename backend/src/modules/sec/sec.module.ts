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
  IsString,
  Matches,
  MaxLength,
} from "class-validator";
import { PrivacyPurpose, Role } from "../../database/models";
import type {
  AuthenticatedRequest,
  CurrentUser,
} from "../../common/request-user";
import { Database, DatabaseModule } from "../../database/database.module";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";
import { notifyStaff } from "../../shared/notifications/notify";

// ADMIN-01: Admin oversees business data read-only; Manager approves and operates.
const managers = [Role.ADMIN, Role.MANAGER] as const;

class IncidentDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(120)
  subject!: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(2000)
  description!: string;
}

class PublishDto {
  @IsEnum(PrivacyPurpose)
  purpose!: PrivacyPurpose;

  @IsString()
  @Matches(/\S/)
  @MaxLength(120)
  title!: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(2000)
  description!: string;
}

class ConsentDto {
  @IsBoolean()
  allowed!: boolean;
}

class IncidentUpdateDto {
  @IsIn(["INVESTIGATING", "VERIFIED", "DISMISSED"])
  status!: "INVESTIGATING" | "VERIFIED" | "DISMISSED";

  @IsString()
  @Matches(/\S/)
  @MaxLength(1000)
  outcome!: string;
}

@Injectable()
class SecService {
  constructor(private readonly db: Database) {}

  async policies(user: CurrentUser) {
    const policies = await this.db.privacyPolicy.findMany({
      orderBy: [{ purpose: "asc" }, { version: "desc" }],
      distinct: ["purpose"],
      select: {
        id: true,
        purpose: true,
        version: true,
        title: true,
        description: true,
        createdAt: true,
      },
    });
    const policyIds = policies.map((policy) => policy.id);
    if (user.role === Role.CUSTOMER) {
      const choices = await this.db.privacyConsent.findMany({
        where: { userId: user.id, policyId: { in: policyIds } },
        select: { policyId: true, allowed: true },
      });
      const byPolicy = new Map(
        choices.map((choice) => [choice.policyId, choice.allowed]),
      );
      return policies.map((policy) => ({
        ...policy,
        optional: policy.purpose !== "SERVICE",
        allowed: byPolicy.get(policy.id) ?? null,
      }));
    }
    const counts = await this.db.privacyConsent.groupBy({
      by: ["policyId", "allowed"],
      where: { policyId: { in: policyIds } },
      _count: { _all: true },
    });
    return policies.map((policy) => ({
      ...policy,
      optional: policy.purpose !== "SERVICE",
      consented:
        counts.find((count) => count.policyId === policy.id && count.allowed)
          ?._count._all ?? 0,
      declined:
        counts.find((count) => count.policyId === policy.id && !count.allowed)
          ?._count._all ?? 0,
    }));
  }

  async publish(dto: PublishDto) {
    return this.db.transaction(async (tx) => {
      const current = await tx.privacyPolicy.findFirst({
        where: { purpose: dto.purpose },
        orderBy: { version: "desc" },
        select: { version: true, title: true, description: true },
      });
      const title = dto.title.trim();
      const description = dto.description.trim();
      if (current?.title === title && current.description === description)
        throw new ConflictException(
          "Nội dung phiên bản hiện tại đã giống đề xuất",
        );
      return tx.privacyPolicy.create({
        data: {
          purpose: dto.purpose,
          title,
          description,
          version: (current?.version ?? 0) + 1,
        },
        select: { id: true, version: true },
      });
    });
  }

  async consent(user: CurrentUser, policyId: string, allowed: boolean) {
    await this.db.transaction(async (tx) => {
      const policy = await tx.privacyPolicy.findUnique({
        where: { id: policyId },
        select: { purpose: true, version: true },
      });
      if (!policy || policy.purpose === "SERVICE")
        throw new NotFoundException(
          "Mục đích không khả dụng cho lựa chọn đồng ý",
        );
      const newer = await tx.privacyPolicy.findFirst({
        where: { purpose: policy.purpose, version: { gt: policy.version } },
        select: { id: true },
      });
      if (newer)
        throw new ConflictException(
          "Chính sách đã có phiên bản mới. Vui lòng tải lại.",
        );
      await tx.privacyConsent.upsert({
        where: { userId_policyId: { userId: user.id, policyId } },
        create: { userId: user.id, policyId, allowed },
        update: { allowed },
      });
    });
  }

  incidents(user: CurrentUser) {
    return this.db.securityIncident.findMany({
      where: user.role === Role.CUSTOMER ? { reporterId: user.id } : {},
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        subject: true,
        description: true,
        status: true,
        outcome: true,
        createdAt: true,
        updatedAt: true,
        ...(user.role !== Role.CUSTOMER
          ? { reporter: { select: { name: true } } }
          : {}),
      },
    });
  }

  report(user: CurrentUser, dto: IncidentDto) {
    return this.db.transaction(async (tx) => {
      await tx.user.serializeWrite({ id: user.id });
      const data = {
        reporterId: user.id,
        subject: dto.subject.trim(),
        description: dto.description.trim(),
      };
      const existing = await tx.securityIncident.findFirst({
        where: { ...data, status: { in: ["REPORTED", "INVESTIGATING"] } },
        select: { id: true },
      });
      if (existing) return existing;
      const incident = await tx.securityIncident.create({
        data,
        select: { id: true },
      });
      await notifyStaff(tx, {
        actorId: user.id,
        managers: true,
        notice: {
          incidentId: incident.id,
          text: "Có báo cáo sự cố an toàn cần xem xét.",
        },
      });
      await tx.serviceNotification.create({
        data: {
          incidentId: incident.id,
          recipientId: user.id,
          text: "Đã tiếp nhận báo cáo sự cố an toàn của bạn.",
        },
      });
      return incident;
    });
  }

  async updateIncident(id: string, dto: IncidentUpdateDto) {
    const expected =
      dto.status === "INVESTIGATING" ? "REPORTED" : "INVESTIGATING";
    await this.db.transaction(async (tx) => {
      const result = await tx.securityIncident.updateMany({
        where: { id, status: expected },
        data: { status: dto.status, outcome: dto.outcome.trim() },
      });
      if (!result.count)
        throw new ConflictException(
          "Báo cáo không khả dụng cho bước xử lý này",
        );
      const incident = await tx.securityIncident.findUniqueOrThrow({
        where: { id },
        select: { reporterId: true },
      });
      await tx.serviceNotification.create({
        data: {
          incidentId: id,
          recipientId: incident.reporterId,
          text: "Báo cáo sự cố an toàn đã được cập nhật.",
        },
      });
    });
  }
}

@ApiTags("sec")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(...managers, Role.CUSTOMER)
@Controller("sec")
class SecController {
  constructor(private readonly sec: SecService) {}

  @Get("policies")
  policies(@Req() req: AuthenticatedRequest) {
    return this.sec.policies(req.user);
  }

  @Roles(Role.ADMIN)
  @Post("policies")
  publish(@Body() body: PublishDto) {
    return this.sec.publish(body);
  }

  @Roles(Role.CUSTOMER)
  @Post("policies/:id/consent")
  consent(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() body: ConsentDto,
  ) {
    return this.sec.consent(req.user, id, body.allowed);
  }

  @Get("incidents")
  incidents(@Req() req: AuthenticatedRequest) {
    return this.sec.incidents(req.user);
  }

  @Roles(Role.CUSTOMER)
  @Post("incidents")
  report(@Req() req: AuthenticatedRequest, @Body() body: IncidentDto) {
    return this.sec.report(req.user, body);
  }

  @Roles(Role.MANAGER)
  @Post("incidents/:id/update")
  update(@Param("id") id: string, @Body() body: IncidentUpdateDto) {
    return this.sec.updateIncident(id, body);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [SecController],
  providers: [SecService],
})
export class SECModule {}
