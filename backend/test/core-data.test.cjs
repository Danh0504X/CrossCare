require("reflect-metadata");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, readdirSync, unlinkSync, rmdirSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { NestFactory } = require("@nestjs/core");
const { ValidationPipe } = require("@nestjs/common");
const { AppModule } = require("../dist/src/app.module.js");
const { Database } = require("../dist/src/database/database.module.js");

jest.setTimeout(30_000);

let directory;
let app;
let db;
let baseUrl;
const password = "crosscare-fixture-password";

beforeAll(async () => {
  directory = mkdtempSync(join(tmpdir(), "crosscare-test-"));
  process.env.DATABASE_URL = "file:" + join(directory, "integration.db");
  process.env.JWT_SECRET = "crosscare-test-signing-secret-only";
  process.env.DEMO_PASSWORD = password;

  const options = { env: { ...process.env, NODE_ENV: "test" } };
  execFileSync(process.execPath, ["scripts/migrate.mjs"], options);
  const tsx = require.resolve("tsx/cli");
  execFileSync(process.execPath, [tsx, "prisma/seed.ts"], options);
  execFileSync(process.execPath, [tsx, "prisma/seed.ts"], options);

  app = await NestFactory.create(AppModule, {
    logger: false,
    abortOnError: false,
  });
  app.setGlobalPrefix("api");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.listen(0, "127.0.0.1");
  baseUrl = await app.getUrl();
  db = app.get(Database);
  const original = await db.user.findUniqueOrThrow({
    where: { id: "customer" },
  });
  await db.user.create({
    data: {
      id: "customer-other",
      email: "other@crosscare.test",
      name: "Other customer",
      passwordHash: original.passwordHash,
      role: "CUSTOMER",
      customer: {
        create: {
          id: "customer-profile-other",
          orders: {
            create: {
              id: "OTHER-ORDER",
              productId: "BAG",
              totalVnd: 429000,
              status: "CONFIRMED",
            },
          },
        },
      },
    },
  });
});

afterAll(async () => {
  await app?.close();
  if (directory) {
    for (const entry of readdirSync(directory))
      unlinkSync(join(directory, entry));
    rmdirSync(directory);
  }
});

function login(email) {
  return fetch(baseUrl + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

async function tokenFor(name) {
  const response = await login(name + "@crosscare.test");
  expect(response.status).toBe(200);
  return (await response.json()).accessToken;
}

function authenticated(path, token) {
  return fetch(baseUrl + "/api/" + path, {
    headers: { Authorization: "Bearer " + token },
  });
}

function post(path, token, data = {}) {
  return fetch(baseUrl + "/api/" + path, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

test.each([
  ["customer", ["CC-1001", "CC-1002", "CC-1003"]],
  ["other", ["OTHER-ORDER"]],
  ["support", ["CC-1001", "CC-1002"]],
  ["logistics", ["CC-1001", "CC-1003"]],
  ["manager", ["CC-1001", "CC-1002", "CC-1003", "OTHER-ORDER"]],
  ["admin", ["CC-1001", "CC-1002", "CC-1003", "OTHER-ORDER"]],
])("returns only orders in scope for %s", async (name, expectedIds) => {
  const response = await authenticated("orders", await tokenFor(name));
  expect(response.status).toBe(200);
  const orders = await response.json();
  expect(orders.map((order) => order.id).sort()).toEqual(expectedIds);
  if (name === "customer") {
    expect(orders.find((order) => order.id === "CC-1002")).toMatchObject({
      estimatedDeliveryAt: "2026-11-27T00:00:00.000Z",
      deliveredAt: "2026-11-27T00:00:00.000Z",
    });
    expect(orders.find((order) => order.id === "CC-1003")).toMatchObject({
      estimatedDeliveryAt: null,
      deliveredAt: null,
    });
  }
});

test("disabling an account blocks login and access with its existing token", async () => {
  const token = await tokenFor("other");
  expect((await authenticated("auth/me", token)).status).toBe(200);
  await db.user.update({
    where: { id: "customer-other" },
    data: { isActive: false },
  });
  expect((await login("other@crosscare.test")).status).toBe(401);
  expect((await authenticated("auth/me", token)).status).toBe(401);
  expect((await authenticated("orders", token)).status).toBe(401);
});

test("TIM connects customer delivery requests with scoped logistics review and milestones", async () => {
  const [customer, logistics] = await Promise.all([
    tokenFor("customer"),
    tokenFor("logistics"),
  ]);
  const path = "tim/shipments/CC-1001";
  const date = new Date(Date.now() - 86400000).toISOString();
  expect(
    (await post("tim/shipments/OTHER-ORDER/need", customer, { date })).status,
  ).toBe(404);
  expect(
    (await post(path + "/need", customer, { date: "bad-date" })).status,
  ).toBe(400);
  expect((await post(path + "/need", customer, { date })).status).toBe(201);
  expect((await post(path + "/eta", customer, { date })).status).toBe(403);
  expect(
    (await post("tim/shipments/CC-1002/eta", logistics, { date })).status,
  ).toBe(404);
  const response = await post(path + "/requests", customer, {
    method: "EXPRESS",
  });
  expect(response.status).toBe(201);
  const request = "tim/requests/" + (await response.json()).id + "/review";
  expect(
    (await post(path + "/requests", customer, { method: "PICKUP" })).status,
  ).toBe(409);
  expect(
    (await post(request, logistics, { decision: "APPROVED" })).status,
  ).toBe(201);
  expect(
    (await post(request, logistics, { decision: "REJECTED" })).status,
  ).toBe(404);
  let orders = (await (await authenticated("tim/shipments", customer)).json())
    .orders;
  expect(orders.find((order) => order.id === "CC-1001")).toMatchObject({
    neededBy: date,
    deliveryMethod: "EXPRESS",
    lateRisk: true,
    deliveryRequests: [expect.objectContaining({ status: "APPROVED" })],
  });
  expect(
    (
      await post(path + "/events", logistics, {
        status: "DELIVERED",
        detail: "Giao tại điểm nhận",
      })
    ).status,
  ).toBe(201);
  expect(
    (
      await post(path + "/events", logistics, {
        status: "IN_TRANSIT",
        detail: "Cập nhật cũ",
      })
    ).status,
  ).toBe(404);
  orders = (await (await authenticated("tim/shipments", customer)).json())
    .orders;
  expect(orders.find((order) => order.id === "CC-1001")).toMatchObject({
    deliveredAt: expect.any(String),
    status: "DELIVERED",
    lateRisk: false,
    shipmentEvents: [expect.objectContaining({ detail: "Giao tại điểm nhận" })],
  });
});

test("RES keeps support private and connects evidence, review, choice and completion", async () => {
  const [customer, staff, manager, logistics] = await Promise.all(
    ["customer", "support", "manager", "logistics"].map(tokenFor),
  );
  const created = await post("res/orders/CC-1003/tickets", customer, {
    subject: "Kiểm tra đơn",
    text: "Thiếu phụ kiện",
    evidence: true,
  });
  expect(created.status).toBe(201);
  const id = (await created.json()).id;
  const path = "res/tickets/" + id;
  expect(
    (await post(path + "/messages", staff, { text: "Chưa được phân công" }))
      .status,
  ).toBe(404);
  expect((await authenticated("res/tickets", logistics)).status).toBe(403);
  expect(
    (await post(path + "/assignee", manager, { assigneeId: "support" })).status,
  ).toBe(201);
  expect(
    (await post(path + "/messages", staff, { text: "Đã xác minh" })).status,
  ).toBe(201);
  expect(
    (
      await post("res/orders/CC-1001/notice", staff, {
        text: "Đơn đã được giao",
      })
    ).status,
  ).toBe(201);
  const recovery = async (kind, costVnd) => {
    const proposed = await post(path + "/options", staff, {
      kind,
      costVnd,
      description: "Xử lý giả lập",
    });
    expect(proposed.status).toBe(201);
    return "res/options/" + (await proposed.json()).id;
  };
  const refund = await recovery("REFUND", 10000);
  const reship = await recovery("RESHIP", 30000);
  const readTicket = async () =>
    (await (await authenticated("res/tickets", customer)).json()).find(
      (ticket) => ticket.id === id,
    );
  expect((await readTicket()).options).toEqual([]);
  expect(
    (await post(refund + "/review", staff, { decision: "APPROVED" })).status,
  ).toBe(403);
  expect(
    (await post(refund + "/review", manager, { decision: "APPROVED" })).status,
  ).toBe(201);
  expect(
    (await post(reship + "/review", manager, { decision: "APPROVED" })).status,
  ).toBe(201);
  expect(
    (await post(refund + "/choose", customer, { decision: "DECLINED" })).status,
  ).toBe(201);
  expect(
    (await post(reship + "/choose", customer, { decision: "ACCEPTED" })).status,
  ).toBe(201);
  expect(
    (await post(reship + "/choose", customer, { decision: "ACCEPTED" })).status,
  ).toBe(404);
  expect((await post(path + "/resolve", staff)).status).toBe(201);
  const ticket = await readTicket();
  expect(ticket.status).toBe("RESOLVED");
  expect(ticket.messages).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ evidence: true, text: "Thiếu phụ kiện" }),
    ]),
  );
  expect(ticket.options).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        kind: "REFUND",
        costVnd: 10000,
        status: "DECLINED",
      }),
      expect.objectContaining({
        kind: "RESHIP",
        costVnd: 30000,
        status: "ACCEPTED",
      }),
    ]),
  );
  const notices = await (await authenticated("notifications", customer)).json();
  const notice = notices.find((item) => item.text === "Đơn đã được giao");
  expect(notice.readAt).toBeNull();
  expect(await (await authenticated("notifications", staff)).json()).toEqual(
    [],
  );
  await post("notifications/" + notice.id + "/read", staff);
  expect(
    (await (await authenticated("notifications", customer)).json()).find(
      (item) => item.id === notice.id,
    ).readAt,
  ).toBeNull();
  await post("notifications/" + notice.id + "/read", customer);
  expect(
    (await (await authenticated("notifications", customer)).json()).find(
      (item) => item.id === notice.id,
    ).readAt,
  ).toEqual(expect.any(String));
});
