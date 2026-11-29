import {
  Controller,
  Get,
  Module,
  Param,
  Post,
  Req,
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
    return this.db.serviceNotification.findMany({
      where: { recipientId: req.user.id },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      take: 50,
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
