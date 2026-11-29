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
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  IsBoolean,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from "class-validator";
import { Role } from "../../database/models";
import type { AuthenticatedRequest } from "../../common/request-user";
import { Database, DatabaseModule } from "../../database/database.module";
import {
  AuthModule,
  JwtGuard,
  RoleGuard,
  Roles,
} from "../../modules/auth/auth.module";
import { mean, summarizeSurveys } from "../../modules/cs/questionnaire";
import { meetsResolution } from "../../modules/ta/image";
import { definitions, kpiIds, type KpiId } from "./catalog";

const dayMs = 86_400_000;

class PeriodDto {
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  from?: string;
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  to?: string;
}

class TargetDto {
  @IsNumber({ allowNaN: false, allowInfinity: false }) @Min(0) value!: number;
}

class AccessReviewDto {
  @IsString() @Matches(/\S/) @MaxLength(80) reference!: string;
  @IsBoolean() compliant!: boolean;
  @IsString() @Matches(/\S/) @MaxLength(500) note!: string;
}

type Measurement = {
  value: number | null;
  sample: number;
  breakdown?: { route: string; sample: number; value: number | null }[];
};
const measurement = (value: number | null, sample: number): Measurement => ({
  value,
  sample,
});
const ratio = (value: number, sample: number) =>
  measurement(sample ? value / sample : null, sample);

function periodFilter(period: PeriodDto): Record<string, unknown> | undefined {
  if (period.from && period.to && period.from > period.to)
    throw new BadRequestException(
      "Ngày bắt đầu phải trước hoặc trùng ngày kết thúc",
    );
  const localStart = (date: string) => new Date(date + "T00:00:00+07:00");
  if (!period.from && !period.to) return;
  return {
    ...(period.from ? { gte: localStart(period.from) } : {}),
    ...(period.to
      ? { lt: new Date(localStart(period.to).getTime() + dayMs) }
      : {}),
  };
}

// Calendar day in Vietnam time, for date-level delivery commitments.
const localDay = (value: Date) =>
  new Date(value.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);

function validTarget(unit: (typeof definitions)[KpiId]["unit"], value: number) {
  return !(
    (unit === "percent" && value > 1) ||
    (unit === "score" && (value < 1 || value > 5)) ||
    ((unit === "count" || unit === "vnd") && !Number.isInteger(value)) ||
    value < 0 ||
    value > 1e12
  );
}

function deviation(values: number[]) {
  const avg = mean(values);
  return values.length < 2 || avg === null
    ? null
    : Math.sqrt(
        values.reduce((sum, value) => sum + (value - avg) ** 2, 0) /
          values.length,
      );
}

@Injectable()
class KpiService {
  constructor(private readonly db: Database) {}

  async report(period: PeriodDto) {
    const date = periodFilter(period);
    const recorded = { not: null, ...date };
    const [
      alerted,
      tickets,
      resolved,
      receipts,
      recoveries,
      access,
      incidents,
      delivered,
      contents,
      responses,
      targets,
    ] = await this.db.transaction((tx) =>
      Promise.all([
        tx.order.findMany({
          where: { delayAlertRaisedAt: recorded },
          select: {
            delayAlertRaisedAt: true,
            customer: { select: { userId: true } },
            notifications: {
              where: { proactive: true },
              select: { recipientId: true, createdAt: true },
            },
          },
        }),
        tx.supportTicket.findMany({
          where: { createdAt: date },
          select: {
            id: true,
            incident: true,
            options: {
              where: { status: { in: ["APPROVED", "ACCEPTED", "DECLINED"] } },
              take: 1,
              select: { id: true },
            },
            order: {
              select: {
                delayTicketId: true,
                verification: { select: { alertTicketId: true } },
                receipt: { select: { ticketId: true, reviewStatus: true } },
              },
            },
          },
        }),
        tx.supportTicket.findMany({
          where: { status: "RESOLVED", resolvedAt: recorded },
          select: {
            messages: {
              orderBy: [{ createdAt: "asc" }, { id: "asc" }],
              select: { author: { select: { role: true } } },
            },
          },
        }),
        tx.orderReceipt.findMany({
          where: {
            OR: [
              { result: "CORRECT", createdAt: date },
              {
                result: { in: ["WRONG", "MISSING"] },
                reviewStatus: { in: ["VERIFIED", "DISMISSED"] },
                reviewedAt: recorded,
              },
            ],
          },
          select: { result: true, reviewStatus: true },
        }),
        tx.supportTicket.findMany({
          where: {
            status: "RESOLVED",
            resolvedAt: recorded,
            order: {
              receipt: {
                result: { in: ["WRONG", "MISSING"] },
                reviewStatus: "VERIFIED",
              },
            },
          },
          select: {
            id: true,
            order: { select: { receipt: { select: { ticketId: true } } } },
            options: {
              where: { status: "ACCEPTED" },
              select: { costVnd: true },
            },
          },
        }),
        tx.accessReview.findMany({
          where: { createdAt: date },
          select: { compliant: true },
        }),
        tx.securityIncident.findMany({
          where: { updatedAt: date, status: { in: ["VERIFIED", "DISMISSED"] } },
          select: { status: true },
        }),
        tx.order.findMany({
          where: { status: "DELIVERED", deliveredAt: recorded },
          select: {
            createdAt: true,
            deliveredAt: true,
            committedDeliveryAt: true,
            route: true,
          },
        }),
        tx.productContent.findMany({
          where: { createdAt: date },
          select: { width: true, height: true, localizationPassed: true },
        }),
        tx.surveyResponse.findMany({
          where: { createdAt: date },
          select: {
            kind: true,
            satisfaction: true,
            effort: true,
            answers: true,
            questionnaireVersion: true,
          },
        }),
        tx.kpiTarget.findMany({ select: { id: true, value: true } }),
      ]),
    );
    const surveyed = summarizeSurveys(responses);
    // Survey-based KPIs read the variable codes declared in the catalog. A code
    // missing from the active questionnaire yields "insufficient data", never a
    // value taken from another item.
    const variableScore = (codes: readonly string[]): Measurement => {
      const found = codes.map((code) =>
        surveyed.variables.find((item) => item.id === code),
      );
      if (found.some((item) => !item)) return measurement(null, 0);
      const sample = Math.min(...found.map((item) => item!.count));
      const means = found.flatMap((item) =>
        item!.mean === null ? [] : [item!.mean],
      );
      return measurement(sample > 0 ? mean(means) : null, sample);
    };

    // RES01: an order needs a proactive update once a delivery risk is
    // detected; it counts as updated when its customer received a proactive
    // notice at or after that moment.
    const updated = alerted.filter((order) =>
      order.notifications.some(
        (notice) =>
          notice.recipientId === order.customer.userId &&
          notice.createdAt >= order.delayAlertRaisedAt!,
      ),
    );
    // RES02: eligible incidents are tickets opened for a recorded service
    // failure; a wrong/missing receipt qualifies only once it was verified.
    const eligible = tickets.filter((ticket) => {
      const receipt = ticket.order.receipt;
      const verifiedReceipt =
        receipt?.ticketId === ticket.id && receipt.reviewStatus === "VERIFIED";
      if (ticket.incident === "RECEIPT") return verifiedReceipt;
      return Boolean(
        ticket.incident ||
        ticket.order.delayTicketId === ticket.id ||
        ticket.order.verification?.alertTicketId === ticket.id ||
        verifiedReceipt,
      );
    });
    // RES03: consecutive customer messages without a staff reply in between
    // form one contact.
    const contacts = resolved.reduce(
      (total, ticket) =>
        total +
        ticket.messages.filter(
          (message, index) =>
            message.author.role === Role.CUSTOMER &&
            ticket.messages[index - 1]?.author.role !== Role.CUSTOMER,
        ).length,
      0,
    );
    const firstTime = receipts.filter(
      (row) => row.result === "CORRECT" || row.reviewStatus === "DISMISSED",
    ).length;
    const incidentCosts = recoveries
      .filter((ticket) => ticket.id === ticket.order.receipt?.ticketId)
      .map((ticket) =>
        ticket.options.reduce((sum, option) => sum + option.costVnd, 0),
      );
    const committed = delivered.filter((order) => order.committedDeliveryAt);
    const durations = new Map<string, number[]>();
    for (const order of delivered)
      if (order.route && order.deliveredAt! >= order.createdAt)
        durations.set(order.route, [
          ...(durations.get(order.route) ?? []),
          (order.deliveredAt!.getTime() - order.createdAt.getTime()) / dayMs,
        ]);
    const routes = [...durations]
      .map(([route, values]) => ({
        route,
        sample: values.length,
        value: deviation(values),
      }))
      .sort((a, b) => a.route.localeCompare(b.route));
    const measured = routes.filter((row) => row.value !== null);
    const support = responses.filter((row) => row.kind === "SUPPORT");
    const localized = contents.filter((row) => row.localizationPassed !== null);
    const measurements: Record<KpiId, Measurement> = {
      KPI_RES01: ratio(updated.length, alerted.length),
      KPI_RES02: ratio(
        eligible.filter((row) => row.options.length).length,
        eligible.length,
      ),
      KPI_RES03: measurement(
        resolved.length ? contacts / resolved.length : null,
        resolved.length,
      ),
      KPI_REL01: ratio(firstTime, receipts.length),
      KPI_REL02: ratio(receipts.length - firstTime, receipts.length),
      KPI_REL03: measurement(mean(incidentCosts), incidentCosts.length),
      KPI_SEC01: ratio(
        access.filter((row) => row.compliant).length,
        access.length,
      ),
      KPI_SEC02: measurement(
        incidents.length
          ? incidents.filter((row) => row.status === "VERIFIED").length
          : null,
        incidents.length,
      ),
      KPI_SEC03: variableScore(definitions.KPI_SEC03.variables),
      KPI_TIM01: ratio(
        committed.filter(
          (row) =>
            localDay(row.deliveredAt!) <= localDay(row.committedDeliveryAt!),
        ).length,
        committed.length,
      ),
      KPI_TIM02: {
        ...measurement(
          measured.length
            ? Math.max(...measured.map((row) => row.value!))
            : null,
          measured.reduce((sum, row) => sum + row.sample, 0),
        ),
        breakdown: routes,
      },
      KPI_TIM03: variableScore(definitions.KPI_TIM03.variables),
      KPI_TA01: ratio(
        contents.filter((row) => meetsResolution(row.width, row.height)).length,
        contents.length,
      ),
      KPI_TA02: ratio(
        localized.filter((row) => row.localizationPassed).length,
        localized.length,
      ),
      KPI_TA03: variableScore(definitions.KPI_TA03.variables),
      KPI_CS01: measurement(
        mean(support.map((row) => row.satisfaction)),
        support.length,
      ),
      KPI_CS02: measurement(surveyed.ces, surveyed.cesCount),
      KPI_CS03: measurement(surveyed.overall, surveyed.overallCount),
    };
    // A custom target saved under an earlier unit of the same KPI no longer
    // applies; the suggested target is used until an Admin saves a new one.
    const byId = new Map(
      targets
        .filter(
          (item) =>
            kpiIds.includes(item.id as KpiId) &&
            validTarget(definitions[item.id as KpiId].unit, item.value),
        )
        .map((item) => [item.id, item.value]),
    );
    return {
      period: {
        from: period.from ?? null,
        to: period.to ?? null,
        timezone: "Asia/Ho_Chi_Minh",
      },
      source: "SIMULATED_OPERATIONS",
      questionnaire: surveyed.questionnaire,
      metrics: kpiIds.map((id) => {
        const definition = definitions[id];
        const { value, sample, breakdown } = measurements[id];
        const target = byId.get(id) ?? definition.defaultTarget;
        return {
          id,
          ...definition,
          value,
          sample,
          ...(breakdown ? { breakdown } : {}),
          target,
          targetSource: byId.has(id) ? "CUSTOM" : "SUGGESTED",
          status:
            value === null || sample < definition.minimumSample
              ? "INSUFFICIENT"
              : (
                    definition.direction === "min"
                      ? value >= target
                      : value <= target
                  )
                ? "MET"
                : "NOT_MET",
        };
      }),
    };
  }

  async target(id: string, value: number) {
    if (!kpiIds.includes(id as KpiId))
      throw new NotFoundException("Không tìm thấy KPI");
    if (!validTarget(definitions[id as KpiId].unit, value)) {
      throw new BadRequestException("Ngưỡng vượt phạm vi của đơn vị KPI");
    }
    await this.db.kpiTarget.upsert({
      where: { id },
      create: { id, value },
      update: { value },
    });
  }

  reviews() {
    return this.db.accessReview.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      take: 30,
      select: {
        id: true,
        reference: true,
        compliant: true,
        note: true,
        createdAt: true,
        reviewer: { select: { name: true } },
      },
    });
  }

  async record(reviewerId: string, dto: AccessReviewDto) {
    try {
      return await this.db.accessReview.create({
        data: {
          reviewerId,
          reference: dto.reference.trim().toLowerCase(),
          compliant: dto.compliant,
          note: dto.note.trim(),
        },
        select: { id: true },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      )
        throw new ConflictException("Mã tham chiếu đã được rà soát");
      throw error;
    }
  }
}

@ApiTags("kpi")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(Role.ADMIN, Role.MANAGER)
@Controller("kpi")
class KpiController {
  constructor(private readonly kpi: KpiService) {}

  @Get("report")
  report(@Query() query: PeriodDto) {
    return this.kpi.report(query);
  }

  @Roles(Role.ADMIN)
  @Post("targets/:id")
  target(@Param("id") id: string, @Body() dto: TargetDto) {
    return this.kpi.target(id, dto.value);
  }

  @Get("access-reviews")
  reviews() {
    return this.kpi.reviews();
  }

  @Post("access-reviews")
  record(@Req() req: AuthenticatedRequest, @Body() dto: AccessReviewDto) {
    return this.kpi.record(req.user.id, dto);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [KpiController],
  providers: [KpiService],
})
export class KpiModule {}
