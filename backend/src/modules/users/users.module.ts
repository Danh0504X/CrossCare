import { Injectable, Module } from "@nestjs/common";
import { Database, DatabaseModule } from "../../database/database.module";

const publicFields = { id: true, email: true, name: true, role: true } as const;

@Injectable()
export class UsersService {
  constructor(private readonly db: Database) {}

  findForLogin(email: string) {
    return this.db.user.findUnique({
      where: { email, isActive: true },
      select: { ...publicFields, passwordHash: true },
    });
  }

  findCurrent(id: string) {
    return this.db.user.findUnique({
      where: { id, isActive: true },
      select: publicFields,
    });
  }
}

@Module({
  imports: [DatabaseModule],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
