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

async function getJson(path, token) {
  const response = await authenticated(path, token);
  expect(response.status).toBe(200);
  return response.json();
}

test("REL verifies actual packing, blocks discrepancies and records customer receiving results", async () => {
  const [customer, manager, support, logistics] = await Promise.all(
    ["customer", "manager", "support", "logistics"].map(tokenFor),
  );
  const order = "rel/orders/CC-1003";
  const movement = () =>
    post("tim/shipments/CC-1003/events", logistics, {
      status: "IN_TRANSIT",
      detail: "Đã bàn giao",
    });
  const initial = {
    sku: "BOTTLE",
    variant: "",
    quantity: 1,
    recipientRef: "REF-CC-1003",
  };
  const wrong = { ...initial, quantity: 2 };
  expect((await movement()).status).toBe(409);
  expect((await post(order + "/verify", customer, initial)).status).toBe(403);
  expect((await post(order + "/verify", support, initial)).status).toBe(404);
  const checked = await post(order + "/verify", manager, wrong);
  expect(checked.status).toBe(201);
  expect(await checked.json()).toEqual({ matches: false });
  expect((await movement()).status).toBe(409);
  const adjustment = {
    variant: "Xanh",
    quantity: 2,
    recipientRef: "REF-CC-1003",
  };
  expect(
    (await post("rel/orders/OTHER-ORDER/corrections", customer, adjustment))
      .status,
  ).toBe(404);
  const request = await post(order + "/corrections", customer, adjustment);
  expect(request.status).toBe(201);
  expect(
    (await post(order + "/corrections", customer, adjustment)).status,
  ).toBe(409);
  const review = "rel/corrections/" + (await request.json()).id + "/review";
  expect((await post(review, support, { decision: "APPROVED" })).status).toBe(
    404,
  );
  expect((await post(review, manager, { decision: "APPROVED" })).status).toBe(
    201,
  );
  const updated = (await getJson("rel/orders", customer)).find(
    (item) => item.id === "CC-1003",
  );
  expect(updated).toMatchObject({
    ...adjustment,
    verification: { valid: false },
  });
  expect((await movement()).status).toBe(409);
  const matched = await post(order + "/verify", manager, {
    ...adjustment,
    sku: "BOTTLE",
  });
  expect(await matched.json()).toEqual({ matches: true });
  expect((await movement()).status).toBe(201);
  expect(
    (
      await post(order + "/receipt", customer, {
        result: "CORRECT",
        detail: "",
      })
    ).status,
  ).toBe(404);
  const receipt = "rel/orders/CC-1002/receipt";
  expect(
    (
      await post(receipt, customer, {
        result: "MISSING",
        detail: "Thiếu phụ kiện",
      })
    ).status,
  ).toBe(201);
  expect(
    (await post(receipt, customer, { result: "CORRECT", detail: "" })).status,
  ).toBe(409);
  expect((await authenticated("rel/sellers", customer)).status).toBe(403);
  expect(await getJson("rel/sellers", manager)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        reported: 1,
        wrong: 0,
        missing: 1,
        errorRate: 1,
        risk: "LOW_SAMPLE",
      }),
    ]),
  );
});

test("SEC keeps choices versioned and incident details restricted to the owner and managers", async () => {
  await db.user.update({
    where: { id: "customer-other" },
    data: { isActive: true },
  });
  const [customer, other, manager, support] = await Promise.all(
    ["customer", "other", "manager", "support"].map(tokenFor),
  );
  const policies = await getJson("sec/policies", customer);
  expect(policies).toHaveLength(3);
  const analytics = policies.find((policy) => policy.purpose === "ANALYTICS");
  const required = policies.find((policy) => policy.purpose === "SERVICE");
  expect(analytics.allowed).toBeNull();
  expect(
    (
      await post("sec/policies/" + required.id + "/consent", customer, {
        allowed: false,
      })
    ).status,
  ).toBe(404);
  const choice = "sec/policies/" + analytics.id + "/consent";
  expect((await post(choice, customer, { allowed: true })).status).toBe(201);
  expect(
    (await getJson("sec/policies", manager)).find(
      (policy) => policy.id === analytics.id,
    ).consented,
  ).toBe(1);
  expect(
    (await getJson("sec/policies", other)).find(
      (policy) => policy.id === analytics.id,
    ).allowed,
  ).toBeNull();
  expect((await post(choice, customer, { allowed: false })).status).toBe(201);
  expect(
    (await getJson("sec/policies", customer)).find(
      (policy) => policy.id === analytics.id,
    ).allowed,
  ).toBe(false);
  const change = {
    purpose: "ANALYTICS",
    title: "Đo lường V2",
    description: "Phạm vi demo cập nhật.",
  };
  expect((await post("sec/policies", customer, change)).status).toBe(403);
  expect((await post("sec/policies", manager, change)).status).toBe(201);
  expect((await post(choice, customer, { allowed: true })).status).toBe(409);
  expect(
    (await getJson("sec/policies", customer)).find(
      (policy) => policy.purpose === "ANALYTICS",
    ),
  ).toMatchObject({ version: 2, allowed: null });

  expect(
    (
      await post("sec/incidents", customer, {
        subject: "   ",
        description: "Chi tiết",
      })
    ).status,
  ).toBe(400);
  const report = await post("sec/incidents", customer, {
    subject: "Thông tin hiển thị",
    description: "Cần xác minh dữ liệu hiển thị.",
  });
  expect(report.status).toBe(201);
  const { id } = await report.json();
  expect(
    (await getJson("sec/incidents", other)).find((item) => item.id === id),
  ).toBeUndefined();
  expect((await authenticated("sec/incidents", support)).status).toBe(403);
  const path = "sec/incidents/" + id + "/update";
  expect(
    (
      await post(path, customer, {
        status: "INVESTIGATING",
        outcome: "Đang rà soát",
      })
    ).status,
  ).toBe(403);
  expect(
    (await post(path, manager, { status: "VERIFIED", outcome: "Đã xác minh" }))
      .status,
  ).toBe(409);
  expect(
    (
      await post(path, manager, {
        status: "INVESTIGATING",
        outcome: "Đang rà soát",
      })
    ).status,
  ).toBe(201);
  expect(
    (await post(path, manager, { status: "VERIFIED", outcome: "Đã xác minh" }))
      .status,
  ).toBe(201);
  const incident = (await getJson("sec/incidents", customer)).find(
    (item) => item.id === id,
  );
  expect(incident).toMatchObject({
    status: "VERIFIED",
    outcome: "Đã xác minh",
  });
  expect(incident).not.toHaveProperty("reporter");
});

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
