import { randomUUID } from "node:crypto";
import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Module,
  NotFoundException,
  Param,
  Post,
  Req,
  ServiceUnavailableException,
  Logger,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import type { AuthenticatedRequest } from "../../common/request-user";
import {
  Database,
  DatabaseModule,
  type TransactionStore,
} from "../../database/database.module";
import { DeliveryMethod, OrderStatus, Role } from "../../database/models";
import { notifyStaff } from "../../shared/notifications/notify";
import { AuthModule, JwtGuard, RoleGuard, Roles } from "../auth/auth.module";
import { updateDeliveryAlert } from "../res/delivery-delay";
import { dayMs, loadShippingOptions } from "../tim/shipping-options";

const text = /\S/;
const skuPattern = /^[A-Z0-9][A-Z0-9-]{1,39}$/;
// A delivery lane such as CN-HCM (origin-destination), used by KPI_TIM02.
const routePattern = /^[A-Z0-9]{2,10}(-[A-Z0-9]{2,10}){1,3}$/;

class SellerDto {
  @IsString() @Matches(text) @MaxLength(120) name!: string;
}

class UpdateSellerDto extends SellerDto {
  @IsBoolean() isActive!: boolean;
}

class ProductDto {
  @IsString() @Matches(skuPattern) sku!: string;
  @IsString() @Matches(text) @MaxLength(120) name!: string;
  @IsString() @MaxLength(80) sellerId!: string;
}

class UpdateProductDto extends ProductDto {
  @IsBoolean() isActive!: boolean;
}

class FulfillmentDto {
  @IsString() @MaxLength(80) productId!: string;
  @IsOptional() @IsString() @MaxLength(80) variant!: string | null;
  @IsInt() @Min(1) @Max(99) quantity!: number;
  @IsOptional() @IsString() @MaxLength(80) recipientRef!: string | null;
  @IsOptional() @IsString() @Matches(routePattern) route!: string | null;
  @IsInt() @Min(0) @Max(1_000_000_000) totalVnd!: number;
  @IsOptional() @IsString() @MaxLength(80) supportId!: string | null;
  @IsOptional() @IsString() @MaxLength(80) logisticsId!: string | null;
}

class CreateOrderDto extends FulfillmentDto {
  @IsString() @MaxLength(80) customerId!: string;
  @IsEnum(DeliveryMethod) deliveryMethod!: DeliveryMethod;
  @IsOptional() @IsDateString({ strict: true }) neededBy?: string;
}

class ShippingOptionDto {
  @IsInt() @Min(1) @Max(30) days!: number;
  @IsInt() @Min(0) @Max(10_000_000) feeVnd!: number;
  @IsBoolean() active!: boolean;
}

const optional = (value?: string | null) => value?.trim() || null;

async function uniqueSku<T>(write: () => Promise<T>) {
  try {
    return await write();
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    )
      throw new ConflictException("SKU đã được sử dụng");
    throw error;
  }
}

async function lockSeller(tx: TransactionStore, id: string) {
  const seller = await tx.seller.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!seller) throw new NotFoundException("Không tìm thấy nhà bán");
  await tx.seller.serializeWrite({ id });
  return seller.isActive !== false;
}

async function lockProduct(tx: TransactionStore, id: string) {
  const product = await tx.product.findUnique({
    where: { id },
    select: { sellerId: true, isActive: true },
  });
  if (!product) throw new NotFoundException("Không tìm thấy sản phẩm");
  await tx.product.serializeWrite({ id });
  return product;
}

async function requireOrderableProduct(tx: TransactionStore, id: string) {
  const product = await lockProduct(tx, id);
  if (product.isActive === false || !(await lockSeller(tx, product.sellerId)))
    throw new ConflictException(
      "Sản phẩm hoặc nhà bán đang ngừng hoạt động, không thể dùng cho đơn",
    );
}

async function requireStaff(
  tx: TransactionStore,
  id: string | null,
  role: Role,
) {
  if (!id) return;
  const user = await tx.user.findFirst({
    where: { id, role, isActive: true },
    select: { id: true },
  });
  if (!user)
    throw new ConflictException(
      role === Role.SUPPORT_STAFF
        ? "Nhân viên CSKH không hợp lệ hoặc đã bị vô hiệu hóa"
        : "Đối tác vận chuyển không hợp lệ hoặc đã bị vô hiệu hóa",
    );
}

async function notifyAssignment(
  tx: TransactionStore,
  actorId: string,
  orderId: string,
  supportId: string | null,
  logisticsId: string | null,
) {
  if (!supportId && !logisticsId) return;
  await notifyStaff(tx, {
    actorId,
    supportId,
    logisticsId,
    notice: {
      orderId,
      shipmentLink: true,
      text: "Bạn được phân công phụ trách một đơn hàng.",
    },
  });
}

const orderFields = {
  id: true,
  status: true,
  createdAt: true,
  totalVnd: true,
  quantity: true,
  variant: true,
  recipientRef: true,
  deliveryMethod: true,
  neededBy: true,
  estimatedDeliveryAt: true,
  committedDeliveryAt: true,
  route: true,
  supportId: true,
  logisticsId: true,
  customer: {
    select: { id: true, user: { select: { name: true, email: true } } },
  },
  product: { select: { id: true, sku: true, name: true } },
  verification: { select: { orderId: true } },
  receipt: { select: { orderId: true } },
  _count: { select: { corrections: true, tickets: true } },
} as const;

// Fulfillment details stay editable only before REL, RES or shipping history exists.
function hasHistory(order: {
  status: OrderStatus;
  verification: unknown;
  receipt: unknown;
  _count: Record<string, number>;
}) {
  return Boolean(
    order.status !== OrderStatus.CONFIRMED ||
    order.verification ||
    order.receipt ||
    order._count.corrections ||
    order._count.tickets,
  );
}

@ApiTags("admin data")
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleGuard)
@Roles(Role.ADMIN)
@Controller("admin")
class AdminDataController {
  constructor(private readonly db: Database) {}

  private restoringDemo = false;

  @Get("demo-reset")
  demoResetSettings() {
    return { snapshot: this.db.demoSnapshot() };
  }

  @Post("demo-reset")
  async resetDemo() {
    const snapshot = this.db.demoSnapshot();
    if (!snapshot)
      throw new ServiceUnavailableException(
        "Chưa cấu hình snapshot cho môi trường demo.",
      );
    if (this.restoringDemo)
      throw new ConflictException("Một bản demo đang được chuẩn bị.");
    this.restoringDemo = true;
    try {
      return { database: await this.db.restoreDemo(snapshot) };
    } catch (error) {
      Logger.warn(
        "Demo snapshot restoration failed: " +
          (error instanceof Error ? error.name : "unknown"),
        AdminDataController.name,
      );
      throw new ServiceUnavailableException(
        "Không thể tạo bản demo. Kiểm tra snapshot và quyền MongoDB.",
      );
    } finally {
      this.restoringDemo = false;
    }
  }

  @Get("sellers")
  async sellers() {
    const sellers = await this.db.seller.findMany({
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: {
        id: true,
        name: true,
        isActive: true,
        _count: { select: { products: true } },
      },
    });
    // Documents created before ADMIN-01 have no flag and stay active.
    return sellers.map((seller) => ({
      ...seller,
      isActive: seller.isActive !== false,
    }));
  }

  @Post("sellers")
  createSeller(@Body() dto: SellerDto) {
    return this.db.seller.create({
      data: { id: randomUUID(), name: dto.name.trim(), isActive: true },
      select: { id: true, name: true, isActive: true },
    });
  }

  @Post("sellers/:id")
  updateSeller(@Param("id") id: string, @Body() dto: UpdateSellerDto) {
    return this.db.transaction(async (tx) => {
      await lockSeller(tx, id);
      return tx.seller.update({
        where: { id },
        data: { name: dto.name.trim(), isActive: dto.isActive },
        select: { id: true, name: true, isActive: true },
      });
    });
  }

  @Get("products")
  async products() {
    const products = await this.db.product.findMany({
      orderBy: [{ sku: "asc" }],
      select: {
        id: true,
        sku: true,
        name: true,
        isActive: true,
        seller: { select: { id: true, name: true, isActive: true } },
        _count: { select: { orders: true, contents: true } },
      },
    });
    return products.map(({ seller, ...product }) => ({
      ...product,
      isActive: product.isActive !== false,
      seller: { ...seller, isActive: seller.isActive !== false },
    }));
  }

  @Post("products")
  createProduct(@Body() dto: ProductDto) {
    return uniqueSku(() =>
      this.db.transaction(async (tx) => {
        if (!(await lockSeller(tx, dto.sellerId)))
          throw new ConflictException("Nhà bán đang ngừng hoạt động");
        return tx.product.create({
          data: {
            id: randomUUID(),
            sku: dto.sku,
            name: dto.name.trim(),
            sellerId: dto.sellerId,
            isActive: true,
          },
          select: { id: true, sku: true, name: true, isActive: true },
        });
      }),
    );
  }

  @Post("products/:id")
  updateProduct(@Param("id") id: string, @Body() dto: UpdateProductDto) {
    return uniqueSku(() =>
      this.db.transaction(async (tx) => {
        await lockProduct(tx, id);
        const current = await tx.product.findUniqueOrThrow({
          where: { id },
          select: { sku: true, sellerId: true },
        });
        const ordered = await tx.order.findFirst({
          where: { productId: id },
          select: { id: true },
        });
        if (
          ordered &&
          (dto.sku !== current.sku || dto.sellerId !== current.sellerId)
        )
          throw new ConflictException(
            "Sản phẩm đã có đơn hàng. Giữ SKU và nhà bán để bảo toàn kiểm chứng và thống kê; hãy ngừng bán và tạo sản phẩm mới.",
          );
        if (dto.sellerId !== current.sellerId) {
          if (!(await lockSeller(tx, dto.sellerId)))
            throw new ConflictException("Nhà bán đang ngừng hoạt động");
        }
        return tx.product.update({
          where: { id },
          data: {
            sku: dto.sku,
            name: dto.name.trim(),
            sellerId: dto.sellerId,
            isActive: dto.isActive,
          },
          select: { id: true, sku: true, name: true, isActive: true },
        });
      }),
    );
  }

  @Get("customers")
  customers() {
    return this.db.customer.findMany({
      orderBy: [{ id: "asc" }],
      select: {
        id: true,
        user: {
          select: { id: true, name: true, email: true, isActive: true },
        },
        _count: { select: { orders: true } },
      },
    });
  }

  @Get("staff")
  async staff() {
    const users = await this.db.user.findMany({
      where: {
        role: { in: [Role.SUPPORT_STAFF, Role.LOGISTICS_PARTNER] },
      },
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        supportOrders: { select: { status: true } },
        logisticsOrders: { select: { status: true } },
      },
    });
    return users.map(({ supportOrders, logisticsOrders, ...user }) => {
      const orders =
        user.role === Role.SUPPORT_STAFF ? supportOrders : logisticsOrders;
      return {
        ...user,
        orders: orders.length,
        openOrders: orders.filter(
          (order) => order.status !== OrderStatus.DELIVERED,
        ).length,
      };
    });
  }

  @Get("orders")
  async orders() {
    const orders = await this.db.order.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: orderFields,
    });
    return orders.map(({ verification, receipt, _count, ...order }) => ({
      ...order,
      locked: hasHistory({ ...order, verification, receipt, _count }),
    }));
  }

  @Post("orders")
  createOrder(@Req() req: AuthenticatedRequest, @Body() dto: CreateOrderDto) {
    const variant = optional(dto.variant);
    const recipientRef = optional(dto.recipientRef);
    const route = optional(dto.route);
    if (!variant || !recipientRef)
      throw new BadRequestException(
        "Cần nhập biến thể và mã người nhận để REL kiểm chứng đơn",
      );
    if (!route)
      throw new BadRequestException(
        "Cần nhập tuyến giao để đo độ ổn định thời gian giao",
      );
    return this.db.transaction(async (tx) => {
      const customer = await tx.customer.findFirst({
        where: {
          id: dto.customerId,
          user: { role: Role.CUSTOMER, isActive: true },
        },
        select: { user: { select: { id: true } } },
      });
      if (!customer)
        throw new ConflictException(
          "Khách hàng không hợp lệ hoặc tài khoản đã bị vô hiệu hóa",
        );
      await requireOrderableProduct(tx, dto.productId);
      await requireStaff(tx, dto.supportId ?? null, Role.SUPPORT_STAFF);
      await requireStaff(tx, dto.logisticsId ?? null, Role.LOGISTICS_PARTNER);
      const option = (await loadShippingOptions(tx))[dto.deliveryMethod];
      if (!option.active)
        throw new ConflictException("Phương thức giao nhận đang tạm ngừng");
      const now = Date.now();
      const id = "CC-" + randomUUID().slice(0, 8).toUpperCase();
      await tx.order.create({
        data: {
          id,
          customerId: dto.customerId,
          productId: dto.productId,
          supportId: dto.supportId ?? null,
          logisticsId: dto.logisticsId ?? null,
          status: OrderStatus.CONFIRMED,
          totalVnd: dto.totalVnd,
          quantity: dto.quantity,
          variant,
          recipientRef,
          deliveryMethod: dto.deliveryMethod,
          createdAt: new Date(now),
          estimatedDeliveryAt: new Date(now + option.days * dayMs),
          // The first ETA is the original commitment measured by KPI_TIM01.
          committedDeliveryAt: new Date(now + option.days * dayMs),
          route,
          neededBy: dto.neededBy ? new Date(dto.neededBy) : null,
        },
      });
      await tx.shipmentEvent.create({
        data: {
          orderId: id,
          status: OrderStatus.CONFIRMED,
          detail: "Đơn được ghi nhận trong dữ liệu nền",
          occurredAt: new Date(now),
        },
      });
      await tx.order.serializeWrite({ id });
      await updateDeliveryAlert(tx, id, now);
      await tx.serviceNotification.create({
        data: {
          orderId: id,
          shipmentLink: true,
          recipientId: customer.user.id,
          text: "Đơn hàng mới đã được ghi nhận.",
        },
      });
      await notifyAssignment(
        tx,
        req.user.id,
        id,
        dto.supportId ?? null,
        dto.logisticsId ?? null,
      );
      return { id };
    });
  }

  @Post("orders/:id")
  updateOrder(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: FulfillmentDto,
  ) {
    return this.db.transaction(async (tx) => {
      if (!(await tx.order.findUnique({ where: { id }, select: { id: true } })))
        throw new NotFoundException("Không tìm thấy đơn hàng");
      await tx.order.serializeWrite({ id });
      const current = await tx.order.findUniqueOrThrow({
        where: { id },
        select: orderFields,
      });
      if (current.status === OrderStatus.DELIVERED)
        throw new ConflictException(
          "Đơn đã giao được giữ nguyên làm lịch sử nghiệp vụ",
        );
      const supportId = dto.supportId ?? null;
      const logisticsId = dto.logisticsId ?? null;
      const variant = optional(dto.variant);
      const recipientRef = optional(dto.recipientRef);
      const route = optional(dto.route);
      const fulfillmentChanged =
        route !== current.route ||
        dto.productId !== current.product.id ||
        variant !== current.variant ||
        dto.quantity !== current.quantity ||
        recipientRef !== current.recipientRef ||
        dto.totalVnd !== current.totalVnd;
      if (fulfillmentChanged && hasHistory(current))
        throw new ConflictException(
          "Đơn đã có lịch sử kiểm chứng, hỗ trợ hoặc vận chuyển. Chỉ có thể đổi người phụ trách; dùng yêu cầu điều chỉnh của REL cho thông tin thực hiện.",
        );
      if (dto.productId !== current.product.id)
        await requireOrderableProduct(tx, dto.productId);
      if (supportId !== current.supportId)
        await requireStaff(tx, supportId, Role.SUPPORT_STAFF);
      if (logisticsId !== current.logisticsId)
        await requireStaff(tx, logisticsId, Role.LOGISTICS_PARTNER);
      await tx.order.update({
        where: { id },
        data: {
          productId: dto.productId,
          variant,
          quantity: dto.quantity,
          recipientRef,
          route,
          totalVnd: dto.totalVnd,
          supportId,
          logisticsId,
        },
      });
      await notifyAssignment(
        tx,
        req.user.id,
        id,
        supportId !== current.supportId ? supportId : null,
        logisticsId !== current.logisticsId ? logisticsId : null,
      );
      return { id };
    });
  }

  @Get("shipping-options")
  shippingOptions() {
    return loadShippingOptions(this.db);
  }

  @Post("shipping-options/:method")
  updateShippingOption(
    @Req() req: AuthenticatedRequest,
    @Param("method") method: string,
    @Body() dto: ShippingOptionDto,
  ) {
    if (!(method in DeliveryMethod))
      throw new NotFoundException("Không tìm thấy phương thức giao nhận");
    const key = method as DeliveryMethod;
    return this.db.transaction(async (tx) => {
      const options = await loadShippingOptions(tx);
      for (const item of Object.keys(options) as DeliveryMethod[])
        await tx.shippingOption.upsert({
          where: { method: item },
          create: { method: item, ...options[item] },
          update: {},
        });
      // Every write rewrites the full table so concurrent edits cannot both disable the last option.
      for (const item of Object.keys(options) as DeliveryMethod[])
        await tx.shippingOption.serializeWrite({ method: item });
      const next = { ...(await loadShippingOptions(tx)), [key]: dto };
      if (!Object.values(next).some((option) => option.active))
        throw new ConflictException(
          "Cần giữ ít nhất một phương thức giao nhận đang hoạt động",
        );
      await tx.shippingOption.update({
        where: { method: key },
        data: { days: dto.days, feeVnd: dto.feeVnd, active: dto.active },
      });
      const recipients = await tx.user.findMany({
        where: {
          id: { not: req.user.id },
          role: { in: [Role.ADMIN, Role.MANAGER] },
          isActive: true,
        },
        select: { id: true },
      });
      if (recipients.length)
        await tx.serviceNotification.createMany({
          data: recipients.map(({ id: recipientId }) => ({
            recipientId,
            text: "Cấu hình phương thức giao nhận đã được cập nhật.",
          })),
        });
      return next;
    });
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [AdminDataController],
})
export class AdminDataModule {}
