import "dotenv/config";
import { OrderStatus, Role } from "../src/database/models";
import { Database } from "../src/database/database.module";
import { defaultShippingOptions } from "../src/modules/tim/shipping-options";
import { demoPasswordHashes } from "./demo-password-hashes";

async function seed() {
  // A hosted demo (for example on Render) may opt in explicitly; real deployments must not.
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_DEMO_SEED !== "true"
  )
    throw new Error(
      "Demo seed is disabled in production. Set ALLOW_DEMO_SEED=true only for a demo database.",
    );
  const db = new Database();
  await db.onModuleInit();
  try {
    await db.transaction(async (tx) => {
      for (const kind of ["PURCHASE", "SUPPORT", "QUALITY"]) {
        await tx.surveySetting.upsert({
          where: { kind },
          create: { kind, active: true },
          update: {},
        });
      }
      for (const [method, option] of Object.entries(defaultShippingOptions)) {
        await tx.shippingOption.upsert({
          where: { method },
          create: { method, ...option },
          update: {},
        });
      }
      if (
        !(await tx.visualVersion.findFirst({
          where: { active: true },
          select: { id: true },
        }))
      ) {
        await tx.visualVersion.upsert({
          where: { id: "visual-detail-v1" },
          create: {
            id: "visual-detail-v1",
            name: "Chi tiết sản phẩm",
            layout: "DETAIL",
            active: true,
          },
          update: { active: true },
        });
      }
      for (const [purpose, title, description] of [
        [
          "SERVICE",
          "Xử lý đơn hàng và hỗ trợ",
          "Dùng thông tin demo để theo dõi đơn và hỗ trợ khách hàng.",
        ],
        [
          "ANALYTICS",
          "Đo lường chất lượng dịch vụ",
          "Dùng dữ liệu demo để tổng hợp chất lượng dịch vụ.",
        ],
        [
          "UPDATES",
          "Cập nhật cải tiến dịch vụ",
          "Nhận thông tin cập nhật về cải tiến dịch vụ trong demo.",
        ],
      ]) {
        const id = "privacy-" + purpose.toLowerCase() + "-v1";
        await tx.privacyPolicy.upsert({
          where: { id },
          create: { id, purpose, title, description, version: 1 },
          update: {},
        });
      }
      const demoAccounts = [
        ["admin", "Quản trị viên", Role.ADMIN],
        ["manager", "Quản lý chất lượng", Role.MANAGER],
        ["support", "Nhân viên CSKH", Role.SUPPORT_STAFF],
        ["logistics", "Đối tác vận chuyển", Role.LOGISTICS_PARTNER],
        ["customer", "Khách hàng demo", Role.CUSTOMER],
      ] as const;
      const ids = demoAccounts.map(([id]) => id);
      const emails = ids.map((id) => id + "@crosscare.test");
      const taken = await tx.user.findFirst({
        where: { email: { in: emails }, id: { notIn: ids } },
        select: { email: true },
      });
      if (taken)
        throw new Error(
          taken.email +
            " belongs to a non-demo account. Resolve it before seeding.",
        );
      // Demo accounts are always recreated from the fixed hashes. Their IDs
      // stay the same, so demo orders, tickets and notifications stay linked.
      await tx.user.deleteMany({ where: { id: { in: ids } } });
      await tx.user.createMany({
        data: demoAccounts.map(([id, name, role]) => ({
          id,
          name,
          role,
          email: id + "@crosscare.test",
          passwordHash: demoPasswordHashes[id],
          isActive: true,
        })),
      });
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
    await db.onModuleDestroy();
  }
}
void seed().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
