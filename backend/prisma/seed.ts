import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { OrderStatus, PrismaClient, Role } from "../generated/prisma/client";
import { databaseUrl } from "../src/config/environment";
import { hashPassword } from "../src/modules/auth/password";

async function seed() {
  if (process.env.NODE_ENV === "production")
    throw new Error("Demo seed is disabled in production");
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 12 || password.length > 128)
    throw new Error("DEMO_PASSWORD must contain 12–128 characters");
  const passwordHash = await hashPassword(password);
  const db = new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: databaseUrl(), timeout: 5000 }),
  });
  try {
    await db.$transaction(async (tx) => {
      for (const [id, name, role] of [
        ["admin", "Quản trị viên", Role.ADMIN],
        ["manager", "Quản lý chất lượng", Role.MANAGER],
        ["support", "Nhân viên CSKH", Role.SUPPORT_STAFF],
        ["logistics", "Đối tác vận chuyển", Role.LOGISTICS_PARTNER],
        ["customer", "Khách hàng demo", Role.CUSTOMER],
      ] as const) {
        await tx.user.upsert({
          where: { id },
          create: {
            id,
            name,
            role,
            email: id + "@crosscare.test",
            passwordHash,
          },
          update: {},
        });
      }
      await tx.customer.upsert({
        where: { id: "customer-demo" },
        create: { id: "customer-demo", userId: "customer" },
        update: {},
      });
      await tx.seller.upsert({
        where: { id: "seller-demo" },
        create: { id: "seller-demo", name: "Kumo Goods" },
        update: {},
      });
      for (const [id, name] of [
        ["BAG", "Túi đeo chéo"],
        ["CASE", "Hộp phụ kiện"],
        ["BOTTLE", "Bình giữ nhiệt"],
      ]) {
        await tx.product.upsert({
          where: { id },
          create: { id, sku: id, name, sellerId: "seller-demo" },
          update: {},
        });
      }
      for (const [
        id,
        productId,
        status,
        totalVnd,
        supportId,
        logisticsId,
        date,
        eta,
        delivered,
      ] of [
        [
          "CC-1001",
          "BAG",
          OrderStatus.IN_TRANSIT,
          429000,
          "support",
          "logistics",
          "2026-11-26",
          "2026-11-30",
          null,
        ],
        [
          "CC-1002",
          "CASE",
          OrderStatus.DELIVERED,
          189000,
          "support",
          null,
          "2026-11-24",
          "2026-11-27",
          "2026-11-27",
        ],
        [
          "CC-1003",
          "BOTTLE",
          OrderStatus.CONFIRMED,
          315000,
          null,
          "logistics",
          "2026-11-28",
          null,
          null,
        ],
      ] as const) {
        await tx.order.upsert({
          where: { id },
          create: {
            id,
            productId,
            status,
            totalVnd,
            supportId,
            logisticsId,
            createdAt: new Date(date),
            estimatedDeliveryAt: eta ? new Date(eta) : null,
            deliveredAt: delivered ? new Date(delivered) : null,
            customerId: "customer-demo",
          },
          update: {},
        });
      }
    });
  } finally {
    await db.$disconnect();
  }
}
void seed().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
