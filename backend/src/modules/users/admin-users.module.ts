import { randomUUID } from "node:crypto";
import {
  Body,
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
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
  IsEmail,
  IsEnum,
  IsString,
  Length,
  Matches,
  MaxLength,
} from "class-validator";
import type { AuthenticatedRequest } from "../../common/request-user";
import {
  Database,
  DatabaseModule,
  type TransactionStore,
} from "../../database/database.module";
import { Role } from "../../database/models";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";
import { hashPassword } from "../auth/password";

class AccountDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Matches(/\S/) @MaxLength(120) name!: string;
  @IsEnum(Role) role!: Role;
}

class CreateAccountDto extends AccountDto {
  @IsString() @Length(12, 128) password!: string;
}

class UpdateAccountDto extends AccountDto {
  @IsBoolean() isActive!: boolean;
}

const accountFields = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
} as const;

function accountData(dto: AccountDto) {
  return {
    email: dto.email.toLowerCase(),
    name: dto.name.trim(),
    role: dto.role,
  };
}

async function withUniqueEmail<T>(write: () => Promise<T>) {
  try {
    return await write();
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    )
      throw new ConflictException("Email đã được sử dụng");
    throw error;
  }
}

async function lockAdministrator(
  tx: TransactionStore,
  actorId: string,
  targetId = actorId,
) {
  for (const id of [...new Set([actorId, targetId])].sort()) {
    const account = await tx.user.findUnique({
      where: { id },
      select: { role: true, isActive: true },
    });
    if (id === actorId && (!account?.isActive || account.role !== Role.ADMIN))
      throw new ForbiddenException();
    if (!account) throw new NotFoundException("Không tìm thấy tài khoản");
    await tx.user.serializeWrite({ id });
  }
}

async function checkRoleChange(tx: TransactionStore, id: string, role: Role) {
  const dependency =
    role === Role.CUSTOMER
      ? { customer: { orders: { some: {} } } }
      : role === Role.SUPPORT_STAFF
        ? { OR: [{ supportOrders: { some: {} } }, { tickets: { some: {} } }] }
        : role === Role.LOGISTICS_PARTNER
          ? { logisticsOrders: { some: {} } }
          : null;
  if (
    dependency &&
    (await tx.user.findFirst({
      where: { id, ...dependency },
      select: { id: true },
    }))
  )
    throw new ConflictException(
      "Tài khoản có dữ liệu nghiệp vụ liên kết. Hãy giữ vai trò hoặc vô hiệu hóa tài khoản.",
    );
}

// Accounts referenced by business records keep their history; Admin can
// deactivate them instead. Notifications addressed to the account and an
// empty customer profile are removed together with it.
async function checkDeletion(tx: TransactionStore, id: string) {
  const linked = await tx.user.findFirst({
    where: {
      id,
      OR: [
        { customer: { orders: { some: {} } } },
        { supportOrders: { some: {} } },
        { logisticsOrders: { some: {} } },
        { tickets: { some: {} } },
        { messages: { some: {} } },
        { consents: { some: {} } },
        { securityIncidents: { some: {} } },
        { visualFeedback: { some: {} } },
        { surveys: { some: {} } },
        { serviceFeedback: { some: {} } },
        { accessReviews: { some: {} } },
      ],
    },
    select: { id: true },
  });
  if (
    linked ||
    (await tx.orderReceipt.findFirst({
      where: { reviewedById: id },
      select: { orderId: true },
    }))
  )
    throw new ConflictException(
      "Tài khoản có dữ liệu nghiệp vụ liên kết. Hãy vô hiệu hóa thay vì xóa.",
    );
}

async function notifyAdministrators(
  tx: TransactionStore,
  actorId: string,
  text: string,
) {
  const recipients = await tx.user.findMany({
    where: { id: { not: actorId }, role: Role.ADMIN, isActive: true },
    select: { id: true },
  });
  if (recipients.length)
    await tx.serviceNotification.createMany({
      data: recipients.map(({ id: recipientId }) => ({ recipientId, text })),
    });
}

@ApiTags("admin users")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(Role.ADMIN)
@Controller("admin/users")
class AdminUsersController {
  constructor(private readonly db: Database) {}

  @Get()
  list() {
    return this.db.user.findMany({
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: accountFields,
    });
  }

  @Post()
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateAccountDto,
  ) {
    const passwordHash = await hashPassword(dto.password);
    return withUniqueEmail(() =>
      this.db.transaction(async (tx) => {
        await lockAdministrator(tx, req.user.id);
        const created = await tx.user.create({
          data: {
            id: randomUUID(),
            ...accountData(dto),
            passwordHash,
            ...(dto.role === Role.CUSTOMER
              ? { customer: { create: { id: randomUUID() } } }
              : {}),
          },
          select: accountFields,
        });
        await notifyAdministrators(
          tx,
          req.user.id,
          "Một tài khoản đã được tạo.",
        );
        return created;
      }),
    );
  }

  @Post(":id")
  update(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: UpdateAccountDto,
  ) {
    if (id === req.user.id && (dto.role !== Role.ADMIN || !dto.isActive))
      throw new ConflictException(
        "Không thể đổi vai trò hoặc vô hiệu hóa chính tài khoản đang dùng",
      );
    return withUniqueEmail(() =>
      this.db.transaction(async (tx) => {
        await lockAdministrator(tx, req.user.id, id);
        const current = await tx.user.findUniqueOrThrow({
          where: { id },
          select: { role: true, isActive: true },
        });
        if (dto.role !== current.role) {
          await checkRoleChange(tx, id, current.role);
          if (dto.role === Role.CUSTOMER)
            await tx.customer.upsert({
              where: { userId: id },
              create: { id: randomUUID(), userId: id },
              update: {},
            });
        }
        const updated = await tx.user.update({
          where: { id },
          data: { ...accountData(dto), isActive: dto.isActive },
          select: accountFields,
        });
        if (dto.role !== current.role || dto.isActive !== current.isActive)
          await notifyAdministrators(
            tx,
            req.user.id,
            "Vai trò hoặc trạng thái của một tài khoản đã được cập nhật.",
          );
        return updated;
      }),
    );
  }

  @Delete(":id")
  @HttpCode(204)
  async remove(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    if (id === req.user.id)
      throw new ConflictException("Không thể xóa chính tài khoản đang dùng");
    await this.db.transaction(async (tx) => {
      await lockAdministrator(tx, req.user.id, id);
      await checkDeletion(tx, id);
      await tx.serviceNotification.deleteMany({ where: { recipientId: id } });
      await tx.customer.deleteMany({ where: { userId: id } });
      await tx.user.deleteMany({ where: { id } });
      await notifyAdministrators(tx, req.user.id, "Một tài khoản đã bị xóa.");
    });
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [AdminUsersController],
})
export class AdminUsersModule {}
