import {
  Injectable,
  Module,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client";
import { databaseUrl } from "../config/environment";

export function sqliteAdapter() {
  return new PrismaBetterSqlite3({ url: databaseUrl(), timeout: 5000 });
}

@Injectable()
export class Database
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({ adapter: sqliteAdapter() });
  }

  async onModuleInit() {
    await this.$connect();
    await this.$queryRawUnsafe("PRAGMA journal_mode = WAL");
    await this.$executeRawUnsafe("PRAGMA foreign_keys = ON");
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

@Module({ providers: [Database], exports: [Database] })
export class DatabaseModule {}
