import "dotenv/config";
import { crc32, deflateSync } from "node:zlib";
import { Database } from "../src/database/database.module";

function demoImage() {
  const width = 640;
  const height = 480;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const pixels = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = y * (width * 3 + 1) + 1 + x * 3;
      const inside = x >= 96 && x < 544 && y >= 72 && y < 408;
      pixels[offset] = inside ? 44 : 223;
      pixels[offset + 1] = inside ? 102 : 237;
      pixels[offset + 2] = inside ? 115 : 242;
    }
  }
  function chunk(tag: string, bytes: Buffer) {
    const value = Buffer.concat([Buffer.from(tag), bytes]);
    const length = Buffer.alloc(4);
    const checksum = Buffer.alloc(4);
    length.writeUInt32BE(bytes.length);
    checksum.writeUInt32BE(crc32(value));
    return Buffer.concat([length, value, checksum]);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

async function seedDemo() {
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
    const created = await db.transaction(async (tx) => {
      const date = (day: number) => new Date(Date.UTC(2026, 10, day, 4));
      if (
        await tx.order.findUnique({
          where: { id: "DEMO-701" },
          select: { id: true },
        })
      ) {
        // Fixtures installed before KPI-02 lack the fields the aligned KPIs
        // read. Fill only those still empty on the demo fixture records.
        for (const [id, committed] of [
          ["DEMO-701", 26],
          ["DEMO-702", 27],
        ] as const) {
          await tx.order.updateMany({
            where: { id, committedDeliveryAt: null },
            data: { committedDeliveryAt: date(committed) },
          });
          await tx.order.updateMany({
            where: { id, route: null },
            data: { route: "CN-HCM" },
          });
        }
        await tx.order.updateMany({
          where: { id: "DEMO-702", delayAlertRaisedAt: null },
          data: {
            delayAlertId: "demo-alert-702",
            delayAlertRaisedAt: date(27),
          },
        });
        await tx.orderReceipt.updateMany({
          where: { orderId: "DEMO-702", reviewedAt: null },
          data: { reviewedAt: date(28), reviewedById: "support" },
        });
        await tx.supportTicket.updateMany({
          where: { id: "demo-ticket-702", incident: null },
          data: { incident: "RECEIPT" },
        });
        return false;
      }
      const image = demoImage();
      const customer = await tx.customer.findUniqueOrThrow({
        where: { userId: "customer" },
        select: { id: true },
      });
      const order = {
        customerId: customer.id,
        productId: "BAG",
        supportId: "support",
        logisticsId: "logistics",
        totalVnd: 429000,
        status: "DELIVERED" as const,
        route: "CN-HCM",
      };
      await tx.order.createMany({
        data: [
          {
            ...order,
            id: "DEMO-701",
            createdAt: date(24),
            estimatedDeliveryAt: date(26),
            committedDeliveryAt: date(26),
            deliveredAt: date(26),
          },
          {
            ...order,
            id: "DEMO-702",
            createdAt: date(24),
            estimatedDeliveryAt: date(27),
            committedDeliveryAt: date(27),
            // Delivery risk detected on the committed day; the customer was
            // informed proactively the same day (KPI_RES01).
            delayAlertId: "demo-alert-702",
            delayAlertRaisedAt: date(27),
            deliveredAt: date(28),
          },
        ],
      });
      await tx.shipmentEvent.createMany({
        data: [
          {
            orderId: "DEMO-701",
            status: "IN_TRANSIT",
            detail: "Rời kho mô phỏng",
            occurredAt: date(25),
          },
          {
            orderId: "DEMO-701",
            status: "DELIVERED",
            detail: "Giao hàng mô phỏng",
            occurredAt: date(26),
          },
        ],
      });
      for (const [orderId, sku, checkedAt, deliveredAt] of [
        [
          "CC-1002",
          "CASE",
          new Date("2026-11-25T04:00:00Z"),
          new Date("2026-11-27T00:00:00Z"),
        ],
        ["DEMO-701", "BAG", date(24), date(26)],
        ["DEMO-702", "BAG", date(24), date(28)],
      ] as const) {
        const details = await tx.order.findFirst({
          where: { id: orderId, status: "DELIVERED" },
          select: { variant: true, quantity: true, recipientRef: true },
        });
        if (!details) continue;
        await tx.orderVerification.upsert({
          where: { orderId },
          create: {
            orderId,
            sku,
            checkedAt,
            matches: true,
            variant: details.variant ?? "",
            quantity: details.quantity,
            recipientRef: details.recipientRef ?? "",
          },
          update: {},
        });
        const delivered = await tx.shipmentEvent.findFirst({
          where: { orderId, status: "DELIVERED" },
          select: { id: true },
        });
        if (!delivered)
          await tx.shipmentEvent.create({
            data: {
              orderId,
              status: "DELIVERED",
              detail: "Giao hàng mô phỏng",
              occurredAt: deliveredAt,
            },
          });
      }
      await tx.orderReceipt.createMany({
        data: [
          {
            orderId: "DEMO-701",
            result: "CORRECT",
            detail: "Nhận đủ",
            createdAt: date(26),
          },
          {
            orderId: "DEMO-702",
            result: "MISSING",
            reviewStatus: "VERIFIED",
            reviewedAt: date(28),
            reviewedById: "support",
            ticketId: "demo-ticket-702",
            detail: "Thiếu phụ kiện mẫu",
            createdAt: date(28),
          },
        ],
      });
      const ticket = await tx.supportTicket.create({
        data: {
          id: "demo-ticket-702",
          orderId: "DEMO-702",
          assigneeId: "support",
          subject: "Thiếu phụ kiện",
          incident: "RECEIPT",
          status: "RESOLVED",
          createdAt: date(28),
          resolvedAt: date(29),
          options: {
            create: {
              kind: "RESHIP",
              description: "Gửi bổ sung mô phỏng",
              costVnd: 30000,
              status: "ACCEPTED",
              createdAt: date(28),
            },
          },
          messages: {
            create: [
              {
                authorId: "customer",
                text: "Đơn mẫu thiếu một phụ kiện.",
                evidence: true,
                createdAt: date(28),
              },
              {
                authorId: "support",
                text: "Đã ghi nhận gửi bổ sung giả lập.",
                createdAt: date(29),
              },
            ],
          },
        },
      });
      await tx.serviceNotification.create({
        data: {
          orderId: "DEMO-702",
          recipientId: "customer",
          text: "Cập nhật chủ động cho đơn mẫu.",
          proactive: true,
          createdAt: date(27),
        },
      });
      await tx.accessReview.create({
        data: {
          reviewerId: "manager",
          reference: "demo-701-ownership",
          compliant: true,
          note: "Dữ liệu mô phỏng: đối chiếu quyền xem đơn của người sở hữu.",
          createdAt: date(29),
        },
      });
      await tx.securityIncident.create({
        data: {
          reporterId: "customer",
          subject: "Rà soát thông tin demo",
          description: "Báo cáo giả lập.",
          status: "DISMISSED",
          outcome: "Không xác nhận vi phạm trong tình huống mẫu.",
          createdAt: date(28),
          updatedAt: date(29),
        },
      });
      const published = await tx.productContent.findFirst({
        where: { productId: "BAG", status: "PUBLISHED" },
        select: { id: true },
      });
      if (!published) {
        await tx.productContent.create({
          data: {
            id: "demo-content-701",
            productId: "BAG",
            title: "Túi đeo mẫu",
            description:
              "Nội dung tiếng Việt minh họa quy trình công bố. Hình chỉ là mẫu kiểm tra kích thước.",
            specifications: "Kích thước giả lập: 24 × 16 × 8 cm.",
            image: Uint8Array.from(image),
            byteLength: image.length,
            mime: "image/png",
            width: 640,
            height: 480,
            localizationPassed: true,
            status: "PUBLISHED",
            reviewNote: "Đã đối chiếu nội dung demo.",
            createdAt: date(28),
          },
        });
      }
      for (const response of [
        {
          kind: "PURCHASE",
          contextKey: "DEMO-701",
          orderId: "DEMO-701",
          satisfaction: 5,
        },
        {
          kind: "SUPPORT",
          contextKey: ticket.id,
          ticketId: ticket.id,
          satisfaction: 4,
          effort: 4,
        },
      ] as const) {
        await tx.surveyResponse.upsert({
          where: {
            userId_kind_contextKey: {
              userId: "customer",
              kind: response.kind,
              contextKey: response.contextKey,
            },
          },
          create: { ...response, userId: "customer", createdAt: date(29) },
          update: {},
        });
      }
      await tx.surveyResponse.upsert({
        where: {
          userId_kind_contextKey: {
            userId: "customer",
            kind: "QUALITY",
            contextKey: "GENERAL",
          },
        },
        create: {
          userId: "customer",
          kind: "QUALITY",
          contextKey: "GENERAL",
          satisfaction: 4,
          // Illustrative questionnaire DEMO-2026-11, keyed by variable code.
          questionnaireVersion: "DEMO-2026-11",
          answers: {
            RES1: 4,
            RES2: 4,
            RES3: 4,
            RES4: 5,
            RES5: 4,
            REL1: 4,
            REL2: 4,
            REL3: 3,
            REL4: 4,
            REL5: 4,
            SEC1: 4,
            SEC2: 5,
            SEC3: 4,
            SEC4: 4,
            SEC5: 4,
            TIM1: 4,
            TIM2: 3,
            TIM3: 4,
            TIM4: 4,
            TIM5: 5,
            TA1: 4,
            TA2: 5,
            TA3: 4,
            TA4: 4,
            TA5: 4,
          },
          createdAt: date(29),
        },
        update: {},
      });
      return true;
    });
    console.log(
      created
        ? "Demo showcase fixture installed."
        : "Demo showcase fixture already installed; KPI fields refreshed.",
    );
  } finally {
    await db.onModuleDestroy();
  }
}

void seedDemo().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
