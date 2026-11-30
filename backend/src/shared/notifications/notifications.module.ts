import {
  BadRequestException,
  Controller,
  Get,
  Module,
  Param,
  Post,
  Req,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import type { AuthenticatedRequest } from "../../common/request-user";
import { Database, DatabaseModule } from "../../database/database.module";
import { AuthModule, JwtGuard } from "../../modules/auth/auth.module";

@ApiTags("notifications")
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller("notifications")
class NotificationsController {
  constructor(private readonly db: Database) {}

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.find(req.user.id, false, 0, 50);
  }

  @Get("inbox")
  async inbox(
    @Req() req: AuthenticatedRequest,
    @Query("page") requestedPage = "1",
    @Query("filter") filter = "all",
  ) {
    const page = Number(requestedPage);
    const size = 15;
    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > Math.floor(Number.MAX_SAFE_INTEGER / size) ||
      (filter !== "all" && filter !== "unread")
    )
      throw new BadRequestException("Bộ lọc thông báo không hợp lệ.");
    const rows = await this.find(
      req.user.id,
      filter === "unread",
      (page - 1) * size,
      size + 1,
    );
    return { items: rows.slice(0, size), hasNext: rows.length > size };
  }

  private find(
    recipientId: string,
    unread: boolean,
    skip: number,
    take: number,
  ) {
    return this.db.serviceNotification.findMany({
      where: { recipientId, ...(unread ? { readAt: null } : {}) },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip,
      take,
      select: {
        id: true,
        orderId: true,
        surveyKind: true,
        delayAlertId: true,
        relDestination: true,
        ticketId: true,
        feedbackId: true,
        incidentId: true,
        shipmentLink: true,
        text: true,
        createdAt: true,
        readAt: true,
      },
    });
  }

  @Get("unread-count")
  async unreadCount(@Req() req: AuthenticatedRequest) {
    const [total] = await this.db.serviceNotification.groupBy({
      by: ["recipientId"],
      where: { recipientId: req.user.id, readAt: null },
      _count: { _all: true },
    });
    return { count: total?._count._all ?? 0 };
  }

  @Post("read-all")
  async markAllRead(@Req() req: AuthenticatedRequest) {
    await this.db.serviceNotification.updateMany({
      where: { recipientId: req.user.id, readAt: null },
      data: { readAt: new Date() },
    });
  }

  @Post(":id/read")
  async markRead(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    await this.db.serviceNotification.updateMany({
      where: { id, recipientId: req.user.id, readAt: null },
      data: { readAt: new Date() },
    });
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [NotificationsController],
})
export class NotificationsModule {}
