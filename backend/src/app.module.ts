import {
  Controller,
  Get,
  Module,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Database, DatabaseModule } from "./database/database.module";
import { AuthModule } from "./modules/auth/auth.module";
import { AdminDataModule } from "./modules/admin/admin-data.module";
import { AdminUsersModule } from "./modules/users/admin-users.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { RESModule } from "./modules/res/res.module";
import { RELModule } from "./modules/rel/rel.module";
import { SECModule } from "./modules/sec/sec.module";
import { TIMModule } from "./modules/tim/tim.module";
import { TAModule } from "./modules/ta/ta.module";
import { CSModule } from "./modules/cs/cs.module";
import { NotificationsModule } from "./shared/notifications/notifications.module";
import { KpiModule } from "./shared/kpi/kpi.module";
import { StorageModule } from "./shared/storage/storage.module";
import { SimulatorModule } from "./simulator/simulator.module";

@ApiTags("health")
@Controller("health")
class HealthController {
  constructor(private readonly db: Database) {}

  @Get()
  async check() {
    try {
      await this.db.ping();
    } catch {
      throw new ServiceUnavailableException("Database unavailable");
    }
    return { status: "ok", database: "ok" };
  }
}

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    AdminUsersModule,
    AdminDataModule,
    OrdersModule,
    RESModule,
    RELModule,
    SECModule,
    TIMModule,
    TAModule,
    CSModule,
    NotificationsModule,
    KpiModule,
    StorageModule,
    SimulatorModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
