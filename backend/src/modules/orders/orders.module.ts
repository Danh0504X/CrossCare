import {
  Controller,
  Get,
  Injectable,
  Module,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "../../../generated/prisma/client";
import type { Prisma } from "../../../generated/prisma/client";
import type {
  AuthenticatedRequest,
  CurrentUser,
} from "../../common/request-user";
import { Database, DatabaseModule } from "../../database/database.module";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";

export function orderScope(user: CurrentUser): Prisma.OrderWhereInput {
  switch (user.role) {
    case Role.ADMIN:
    case Role.MANAGER:
      return {};
    case Role.CUSTOMER:
      return { customer: { userId: user.id } };
    case Role.SUPPORT_STAFF:
      return { supportId: user.id };
    case Role.LOGISTICS_PARTNER:
      return { logisticsId: user.id };
  }
}

@Injectable()
class OrdersService {
  constructor(private readonly db: Database) {}

  list(user: CurrentUser) {
    return this.db.order.findMany({
      where: orderScope(user),
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        status: true,
        createdAt: true,
        estimatedDeliveryAt: true,
        deliveredAt: true,
        totalVnd: true,
        product: { select: { name: true, seller: { select: { name: true } } } },
      },
    });
  }
}

@ApiTags("orders")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(
  Role.ADMIN,
  Role.MANAGER,
  Role.SUPPORT_STAFF,
  Role.LOGISTICS_PARTNER,
  Role.CUSTOMER,
)
@Controller("orders")
class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(@Req() request: AuthenticatedRequest) {
    return this.orders.list(request.user);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
