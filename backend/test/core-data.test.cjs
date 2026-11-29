require("reflect-metadata");
const { Buffer, Blob } = require("node:buffer");
const { execFileSync } = require("node:child_process");
const { crc32, deflateSync } = require("node:zlib");
const { NestFactory } = require("@nestjs/core");
const { ValidationPipe } = require("@nestjs/common");
const { AppModule } = require("../dist/src/app.module.js");
const { Database } = require("../dist/src/database/database.module.js");
const { TimService } = require("../dist/src/modules/tim/tim.module.js");

jest.setTimeout(30_000);

const { randomUUID } = require("node:crypto");
const { URL } = require("node:url");
const mongoose = require("mongoose");
let testUri;
let app;
let db;
let baseUrl;
const password = "crosscare-fixture-password";

beforeAll(async () => {
  const uri = new URL(
    process.env.MONGO_TEST_URL ??
      "mongodb://127.0.0.1:27018/?replicaSet=crosscareLocal",
  );
  if (
    uri.protocol !== "mongodb:" ||
    !["127.0.0.1", "localhost"].includes(uri.hostname)
  )
    throw new Error("MONGO_TEST_URL must target local MongoDB");
  uri.pathname = "/crosscare_test_" + randomUUID().replaceAll("-", "");
  testUri = uri.toString();
  process.env.MONGO_URL = testUri;
  process.env.JWT_SECRET = "crosscare-test-signing-secret-only";
  process.env.DEMO_PASSWORD = password;

  const options = { env: { ...process.env, NODE_ENV: "test" } };
  const tsx = require.resolve("tsx/cli");
  execFileSync(process.execPath, [tsx, "seed/seed.ts"], options);
  execFileSync(process.execPath, [tsx, "seed/seed.ts"], options);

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
  if (testUri) {
    const connection = await mongoose
      .createConnection(testUri, { serverSelectionTimeoutMS: 3000 })
      .asPromise();
    try {
      await connection.dropDatabase();
    } finally {
      await connection.close();
    }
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

const variableCodes = ["RES", "REL", "SEC", "TIM", "TA"].flatMap((group) =>
  [1, 2, 3, 4, 5].map((index) => group + index),
);
function answersOf(score, overrides = {}) {
  return {
    ...Object.fromEntries(variableCodes.map((code) => [code, score])),
    ...overrides,
  };
}

function png(width, height) {
  function chunk(kind, data) {
    const payload = Buffer.concat([Buffer.from(kind), data]);
    const header = Buffer.alloc(4);
    header.writeUInt32BE(data.length);
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crc32(payload));
    return Buffer.concat([header, payload, tail]);
  }
  const imageHeader = Buffer.alloc(13);
  imageHeader.writeUInt32BE(width, 0);
  imageHeader.writeUInt32BE(height, 4);
  imageHeader[8] = 8;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", imageHeader),
    chunk("IDAT", deflateSync(Buffer.alloc(height * (width + 1)))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

test("TA isolates drafts, enforces image resolution and retains feedback per visual version", async () => {
  const [manager, customer, other] = await Promise.all(
    ["manager", "customer", "other"].map(tokenFor),
  );
  const upload = (token, image) => {
    const form = new FormData();
    for (const [field, value] of Object.entries({
      productId: "BAG",
      title: "Túi đeo mẫu",
      description: "Mô tả tiếng Việt",
      specifications: "Rộng 24 cm",
    }))
      form.set(field, value);
    form.set("image", new Blob([image], { type: "image/png" }), "sample.png");
    return fetch(baseUrl + "/api/ta/contents", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body: form,
    });
  };
  expect((await upload(customer, png(640, 480))).status).toBe(403);
  expect((await upload(manager, Buffer.from("fake image"))).status).toBe(400);
  const low = await upload(manager, png(100, 100));
  expect(low.status).toBe(201);
  const lowPath = "ta/contents/" + (await low.json()).id;
  expect(
    (
      await post(lowPath + "/review", manager, {
        decision: "PUBLISHED",
        note: "Kiểm tra",
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post(lowPath + "/review", manager, {
        decision: "REJECTED",
        note: "Ảnh quá nhỏ",
      })
    ).status,
  ).toBe(201);

  const picture = png(640, 480);
  const draft = await upload(manager, picture);
  expect(draft.status).toBe(201);
  const { id } = await draft.json();
  const path = "ta/contents/" + id;
  expect((await authenticated(path + "/image", customer)).status).toBe(404);
  expect((await getJson("ta/catalog", customer)).contents).toEqual([]);
  expect(
    (
      await post(path + "/review", manager, {
        decision: "PUBLISHED",
        note: "Nội dung đạt kiểm tra",
      })
    ).status,
  ).toBe(201);
  const served = await authenticated(path + "/image", customer);
  expect(served.headers.get("content-type")).toMatch(/^image\/png/);
  expect(Buffer.from(await served.arrayBuffer())).toEqual(picture);

  const created = await post("ta/versions", manager, {
    name: "Trang gọn",
    layout: "COMPACT",
  });
  expect(created.status).toBe(201);
  const versionId = (await created.json()).id;
  const feedback = { versionId, issue: "BLURRY", score: 3, note: "Ảnh hơi mờ" };
  expect((await post(path + "/feedback", customer, feedback)).status).toBe(404);
  expect(
    (await post("ta/versions/" + versionId + "/activate", manager)).status,
  ).toBe(201);
  expect((await post(path + "/feedback", customer, feedback)).status).toBe(201);
  expect((await getJson("ta/catalog", other)).feedback).toEqual([]);
  const report = await getJson("ta/catalog", manager);
  expect(report.stats.find((item) => item.id === versionId)).toMatchObject({
    count: 1,
    mean: 3,
    blurry: 1,
  });
  const replacement = await upload(manager, picture);
  const latest = (await replacement.json()).id;
  expect(
    (
      await post("ta/contents/" + latest + "/review", manager, {
        decision: "PUBLISHED",
        note: "Thay ảnh",
      })
    ).status,
  ).toBe(201);
  expect(
    (await getJson("ta/catalog", customer)).contents.map(
      (content) => content.id,
    ),
  ).toEqual([latest]);
  expect((await authenticated(path + "/image", customer)).status).toBe(404);
});

test("CS scores valid survey contexts and keeps improvement feedback scoped", async () => {
  const [manager, support, customer, other] = await Promise.all(
    ["manager", "support", "customer", "other"].map(tokenFor),
  );
  const { id: ticketId } = await db.supportTicket.create({
    data: { orderId: "CC-1002", subject: "Hồ sơ đánh giá", status: "RESOLVED" },
    select: { id: true },
  });
  const empty = await getJson("cs/summary", manager);
  expect(empty).toMatchObject({
    responses: 0,
    csat: null,
    ces: null,
    overall: null,
  });
  const form = await getJson("cs/surveys", customer);
  expect(form.questions).toHaveLength(25);
  expect(form.questions.map((item) => item.id)).toEqual(variableCodes);
  expect(form.questionnaire).toMatchObject({
    id: "DEMO-2026-11",
    label: "Bảng hỏi minh họa",
    official: false,
  });
  const purchase = { kind: "PURCHASE", contextId: "CC-1002", satisfaction: 5 };
  expect((await post("cs/surveys", other, purchase)).status).toBe(404);
  expect(
    (await post("cs/settings/PURCHASE", manager, { active: false })).status,
  ).toBe(201);
  expect((await post("cs/surveys", customer, purchase)).status).toBe(409);
  expect(
    (await post("cs/settings/PURCHASE", manager, { active: true })).status,
  ).toBe(201);
  expect((await post("cs/surveys", customer, purchase)).status).toBe(201);
  expect((await post("cs/surveys", customer, purchase)).status).toBe(409);
  expect(
    (
      await post("cs/surveys", customer, {
        kind: "SUPPORT",
        contextId: ticketId,
        satisfaction: 2,
        effort: 4,
      })
    ).status,
  ).toBe(201);
  expect(
    (
      await post("cs/surveys", customer, {
        kind: "QUALITY",
        satisfaction: 3,
        answers: Array(25).fill(4),
      })
    ).status,
  ).toBe(400);
  const partial = answersOf(4);
  delete partial.TA5;
  for (const answers of [
    partial,
    answersOf(4, { OTHER1: 4 }),
    answersOf(4, { SEC2: 6 }),
  ]) {
    expect(
      (
        await post("cs/surveys", customer, {
          kind: "QUALITY",
          satisfaction: 3,
          answers,
        })
      ).status,
    ).toBe(400);
  }
  expect(
    (
      await post("cs/surveys", customer, {
        kind: "QUALITY",
        satisfaction: 3,
        questionnaireVersion: "OLD-VERSION",
        answers: answersOf(4),
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post("cs/surveys", customer, {
        kind: "QUALITY",
        satisfaction: 3,
        questionnaireVersion: "DEMO-2026-11",
        answers: answersOf(4),
      })
    ).status,
  ).toBe(201);
  expect(
    await db.surveyResponse.findFirst({
      where: { kind: "QUALITY", userId: "customer" },
      select: { questionnaireVersion: true, answers: true },
    }),
  ).toMatchObject({
    questionnaireVersion: "DEMO-2026-11",
    answers: { SEC2: 4, TA5: 4 },
  });
  expect((await authenticated("cs/summary", support)).status).toBe(403);
  expect((await getJson("cs/surveys", other)).responses).toEqual([]);
  const summary = await getJson("cs/summary", manager);
  expect(summary).toMatchObject({
    responses: 3,
    csat: 0.5,
    csatCount: 2,
    ces: 4,
    cesCount: 1,
    overall: 3,
  });
  expect(summary.variables).toHaveLength(25);
  expect(summary.questionnaire.id).toBe("DEMO-2026-11");
  expect(
    summary.variables.every((item) => item.mean === 4 && item.count === 1),
  ).toBe(true);
  const feedback = await post("cs/feedback", customer, {
    orderId: "CC-1002",
    subject: "Góp ý bao bì",
    detail: "Nên có chỉ dẫn.",
  });
  expect(feedback.status).toBe(201);
  const { id } = await feedback.json();
  const path = "cs/feedback/" + id;
  expect(
    (await getJson("cs/feedback", other)).find((item) => item.id === id),
  ).toBeUndefined();
  expect(
    (await post(path + "/task", manager, { title: "Thêm chỉ dẫn" })).status,
  ).toBe(409);
  expect(
    (
      await post(path + "/classify", support, {
        category: "TA",
        reply: "Đã tiếp nhận",
      })
    ).status,
  ).toBe(201);
  expect(
    (await post(path + "/task", support, { title: "Thêm chỉ dẫn" })).status,
  ).toBe(201);
  expect(
    (
      await post(path + "/complete", support, {
        outcome: "Đã cập nhật hướng dẫn",
      })
    ).status,
  ).toBe(201);
  expect(
    (await getJson("cs/feedback", customer)).find((item) => item.id === id),
  ).toMatchObject({
    category: "TA",
    reply: "Đã tiếp nhận",
    outcome: "Đã cập nhật hướng dẫn",
  });
});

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
  const attempts = await Promise.all([
    post(path + "/requests", customer, { method: "EXPRESS" }),
    post(path + "/requests", customer, { method: "EXPRESS" }),
  ]);
  expect(attempts.map((item) => item.status).sort()).toEqual([201, 409]);
  const response = attempts.find((item) => item.status === 201);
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
  expect(
    (
      await post(path + "/events", logistics, {
        status: "DELIVERED",
        detail: "Retry",
      })
    ).status,
  ).toBe(404);
  const invites = (await getJson("notifications", customer)).filter(
    (notice) => notice.surveyKind === "PURCHASE",
  );
  expect(invites).toEqual([
    expect.objectContaining({ orderId: "CC-1001", readAt: null }),
  ]);
  expect(await getJson("notifications", logistics)).toEqual([]);
  expect((await post("notifications/read-all", logistics)).status).toBe(201);
  expect(
    (await getJson("notifications", customer)).find(
      ({ id }) => id === invites[0].id,
    ).readAt,
  ).toBeNull();
  expect((await post("notifications/read-all", customer)).status).toBe(201);
  expect(
    (await getJson("notifications", customer)).every((notice) => notice.readAt),
  ).toBe(true);
  const purchase = { kind: "PURCHASE", contextId: "CC-1001", satisfaction: 5 };
  expect((await post("cs/surveys", customer, purchase)).status).toBe(201);
  expect((await post("cs/surveys", customer, purchase)).status).toBe(409);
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
  expect(
    (await getJson("notifications", staff)).some(({ id }) => id === notice.id),
  ).toBe(false);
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

test("KPI returns all 18 values with scoped access, inclusive dates, samples and editable thresholds", async () => {
  const [manager, customer, staff] = await Promise.all(
    ["manager", "customer", "support"].map(tokenFor),
  );
  expect((await authenticated("kpi/report", customer)).status).toBe(403);
  expect((await authenticated("kpi/report", staff)).status).toBe(403);
  expect(
    (await authenticated("kpi/report?from=2031-05-02&to=2031-05-01", manager))
      .status,
  ).toBe(400);
  expect(
    (await authenticated("kpi/report?from=2031-02-30", manager)).status,
  ).toBe(400);
  const empty = await getJson(
    "kpi/report?from=2040-01-01&to=2040-01-01",
    manager,
  );
  expect(empty.metrics).toHaveLength(18);
  expect(
    empty.metrics.every(
      (item) =>
        item.value === null &&
        item.sample === 0 &&
        item.status === "INSUFFICIENT",
    ),
  ).toBe(true);
  expect(
    (await post("kpi/targets/KPI_RES01", customer, { value: 0.5 })).status,
  ).toBe(403);
  expect(
    (await post("kpi/targets/KPI_RES01", manager, { value: 1.1 })).status,
  ).toBe(400);
  expect(
    (await post("kpi/targets/NO_SUCH_ID", manager, { value: 0 })).status,
  ).toBe(404);
  // Research-variable codes are not KPI codes.
  expect((await post("kpi/targets/RES1", manager, { value: 0.5 })).status).toBe(
    404,
  );
  expect(
    (await post("kpi/targets/KPI_RES01", manager, { value: 0.5 })).status,
  ).toBe(201);
  const review = (reference, compliant) =>
    post("kpi/access-reviews", manager, {
      reference,
      compliant,
      note: "Đối chiếu phiên kiểm thử",
    });
  const first = await review("KPI-Review-A", true);
  expect(first.status).toBe(201);
  expect((await review(" kpi-review-a ", false)).status).toBe(409);
  const second = await review("KPI-Review-B", false);
  expect(second.status).toBe(201);
  expect(
    (await getJson("kpi/access-reviews", manager)).filter((item) =>
      item.reference.startsWith("kpi-review-"),
    ),
  ).toHaveLength(2);
  const reviewIds = [(await first.json()).id, (await second.json()).id];

  const start = new Date("2031-05-01T00:00:00+07:00");
  const next = new Date("2031-05-02T00:00:00+07:00");
  const day = 86400000;
  await db.transaction(async (tx) => {
    await tx.accessReview.updateMany({
      where: { id: { in: reviewIds } },
      data: { createdAt: start },
    });
    const customerId = (
      await tx.customer.findUniqueOrThrow({
        where: { userId: "customer" },
        select: { id: true },
      })
    ).id;
    const order = { customerId, productId: "BAG", totalVnd: 45000 };
    const delivered = { ...order, status: "DELIVERED", deliveredAt: start };
    await tx.order.createMany({
      data: [
        {
          ...delivered,
          id: "KPI-A",
          createdAt: new Date(start.getTime() - 2 * day),
          estimatedDeliveryAt: start,
        },
        {
          ...delivered,
          id: "KPI-B",
          createdAt: new Date(start.getTime() - 4 * day),
          estimatedDeliveryAt: new Date(start.getTime() - day),
        },
        { ...order, id: "KPI-C", status: "CONFIRMED", createdAt: start },
        {
          ...order,
          id: "KPI-D",
          status: "CONFIRMED",
          createdAt: new Date(next.getTime() - 1),
        },
        { ...delivered, id: "KPI-OUT", createdAt: next, deliveredAt: next },
      ],
    });
    await tx.serviceNotification.createMany({
      data: [
        {
          orderId: "KPI-C",
          recipientId: "customer",
          text: "Cập nhật chủ động",
          proactive: true,
        },
        { orderId: "KPI-D", recipientId: "customer", text: "Cập nhật tự động" },
      ],
    });
    await tx.orderReceipt.createMany({
      data: [
        { orderId: "KPI-A", result: "CORRECT", detail: "", createdAt: start },
        {
          orderId: "KPI-B",
          result: "WRONG",
          detail: "Sai hàng",
          createdAt: start,
        },
      ],
    });
    const support = await tx.supportTicket.create({
      data: {
        orderId: "KPI-B",
        subject: "Khắc phục lỗi",
        status: "RESOLVED",
        createdAt: start,
        resolvedAt: start,
        options: {
          create: {
            kind: "RESHIP",
            description: "Gửi lại",
            costVnd: 45000,
            status: "ACCEPTED",
          },
        },
        messages: {
          create: [
            { authorId: "customer", text: "Cần hỗ trợ" },
            { authorId: "manager", text: "Đã tiếp nhận" },
          ],
        },
      },
    });
    await tx.supportTicket.create({
      data: {
        orderId: "KPI-C",
        subject: "Chủ động",
        createdAt: start,
        messages: { create: { authorId: "manager", text: "Đã cập nhật" } },
      },
    });
    await tx.securityIncident.createMany({
      data: ["VERIFIED", "DISMISSED", "REPORTED"].map((status) => ({
        reporterId: "customer",
        subject: status,
        description: "Dữ liệu mẫu",
        createdAt: start,
        updatedAt: start,
        status,
      })),
    });
    const product = {
      productId: "BAG",
      title: "Mẫu KPI",
      description: "Mô tả",
      specifications: "Thông số",
      mime: "image/png",
      byteLength: 1,
      image: new Uint8Array([1]),
      createdAt: start,
    };
    await tx.productContent.createMany({
      data: [
        {
          ...product,
          width: 640,
          height: 480,
          status: "ARCHIVED",
          localizationPassed: true,
        },
        {
          ...product,
          width: 400,
          height: 300,
          status: "REJECTED",
          localizationPassed: false,
        },
      ],
    });
    // Keys inserted in reverse order: KPIs must read variable codes, not positions.
    const answers = Object.fromEntries(
      Object.entries(
        answersOf(3, {
          SEC2: 5,
          TIM4: 4,
          TA1: 1,
          TA2: 2,
          TA3: 3,
          TA4: 4,
          TA5: 5,
        }),
      ).reverse(),
    );
    await tx.surveyResponse.createMany({
      data: [
        {
          userId: "customer",
          kind: "PURCHASE",
          contextKey: "KPI-A",
          orderId: "KPI-A",
          satisfaction: 5,
          createdAt: start,
        },
        {
          userId: "customer",
          kind: "SUPPORT",
          contextKey: support.id,
          ticketId: support.id,
          satisfaction: 2,
          effort: 4,
          createdAt: start,
        },
        {
          userId: "customer-other",
          kind: "QUALITY",
          contextKey: "GENERAL",
          satisfaction: 3,
          answers,
          questionnaireVersion: "DEMO-2026-11",
          createdAt: start,
        },
      ],
    });
  });
  const report = await getJson(
    "kpi/report?from=2031-05-01&to=2031-05-01",
    manager,
  );
  expect(report.source).toBe("SIMULATED_OPERATIONS");
  expect(report.period.timezone).toBe("Asia/Ho_Chi_Minh");
  const byId = Object.fromEntries(
    report.metrics.map((row) => [row.id, [row.value, row.sample]]),
  );
  expect(byId).toEqual({
    KPI_RES01: [0.5, 2],
    KPI_RES02: [0.5, 2],
    KPI_RES03: [0.5, 2],
    KPI_REL01: [0.5, 2],
    KPI_REL02: [0.5, 2],
    KPI_REL03: [45000, 1],
    KPI_SEC01: [0.5, 2],
    KPI_SEC02: [1, 2],
    KPI_SEC03: [5, 1],
    KPI_TIM01: [0.5, 2],
    KPI_TIM02: [1, 2],
    KPI_TIM03: [4, 1],
    KPI_TA01: [0.5, 2],
    KPI_TA02: [0.5, 2],
    KPI_TA03: [3, 1],
    KPI_CS01: [0.5, 2],
    KPI_CS02: [4, 1],
    KPI_CS03: [3, 1],
  });
  expect(report.questionnaire).toMatchObject({
    id: "DEMO-2026-11",
    official: false,
  });
  expect(report.metrics.find((row) => row.id === "KPI_SEC03")).toMatchObject({
    module: "SEC",
    variables: ["SEC2"],
  });
  expect(new Set(report.metrics.map((row) => row.module))).toEqual(
    new Set(["RES", "REL", "SEC", "TIM", "TA", "CS"]),
  );
  expect(report.metrics.find((row) => row.id === "KPI_RES01")).toMatchObject({
    target: 0.5,
    targetSource: "CUSTOM",
    status: "MET",
  });
  const one = await getJson(
    "kpi/report?from=2031-05-02&to=2031-05-02",
    manager,
  );
  expect(one.metrics.find((row) => row.id === "KPI_TIM02")).toMatchObject({
    value: null,
    sample: 1,
    status: "INSUFFICIENT",
  });
});

test("TIM delay checks notify scoped recipients and convert concurrently to one RES ticket", async () => {
  await db.user.update({
    where: { id: "customer-other" },
    data: { isActive: true },
  });
  const [customer, manager, staff, logistics, admin, other] = await Promise.all(
    ["customer", "manager", "support", "logistics", "admin", "other"].map(
      tokenFor,
    ),
  );
  const id = "DELAY-WORKFLOW";
  const now = Date.now();
  const future = new Date(now + 86_400_000);
  const overdue = new Date(now - 1_000);
  await db.order.create({
    data: {
      id,
      customerId: "customer-demo",
      productId: "BAG",
      supportId: "support",
      logisticsId: "logistics",
      status: "IN_TRANSIT",
      totalVnd: 1,
      estimatedDeliveryAt: future,
    },
  });
  const path = `tim/shipments/${id}`;
  const alerts = async (token) =>
    (await getJson("res/delay-alerts", token)).filter((row) => row.id === id);
  const notices = async (token) =>
    (await getJson("notifications", token)).filter((row) => row.orderId === id);
  const scan = () => app.get(TimService).checkInTransitDelays();

  await scan();
  expect(await alerts(manager)).toEqual([]);
  expect(
    (await post(path + "/need", other, { date: overdue.toISOString() })).status,
  ).toBe(404);
  expect(
    (await post(path + "/eta", staff, { date: overdue.toISOString() })).status,
  ).toBe(403);
  await db.order.update({
    where: { id },
    data: { estimatedDeliveryAt: overdue },
  });
  await Promise.all([scan(), scan()]);
  const [alert] = await alerts(staff);
  expect(alert).toMatchObject({
    delayAlertId: expect.any(String),
    delayTicketId: null,
  });
  expect(await notices(manager)).toEqual([
    expect.objectContaining({ delayAlertId: alert.delayAlertId }),
  ]);
  expect(await notices(staff)).toHaveLength(1);
  expect(await notices(customer)).toHaveLength(1);
  for (const unrelated of [admin, other, logistics])
    expect(await notices(unrelated)).toEqual([]);
  const convert = `res/delay-alerts/${alert.delayAlertId}/ticket`;
  expect((await post(convert, customer)).status).toBe(403);
  expect((await post(convert, logistics)).status).toBe(403);
  const requests = await Promise.all([
    post(convert, manager),
    post(convert, staff),
  ]);
  expect(requests.map(({ status }) => status)).toEqual([201, 201]);
  const [ticket, repeated] = await Promise.all(
    requests.map((response) => response.json()),
  );
  expect(ticket).toEqual(repeated);
  expect(
    (await getJson("res/tickets", staff)).filter((row) => row.orderId === id),
  ).toEqual([expect.objectContaining({ id: ticket.id })]);

  expect(
    (await post(path + "/eta", logistics, { date: future.toISOString() }))
      .status,
  ).toBe(201);
  expect(await alerts(manager)).toEqual([]);
  expect((await post(convert, staff)).status).toBe(404);
  expect(
    (await post(path + "/need", customer, { date: overdue.toISOString() }))
      .status,
  ).toBe(201);
  expect(await alerts(staff)).toEqual([
    expect.objectContaining({
      delayAlertId: alert.delayAlertId,
      delayTicketId: ticket.id,
    }),
  ]);
  expect(await notices(manager)).toHaveLength(1);
  expect(await notices(customer)).toHaveLength(1);
  expect(
    (
      await post(path + "/events", logistics, {
        status: "DELIVERED",
        detail: "Completed",
      })
    ).status,
  ).toBe(201);
  expect(await alerts(manager)).toEqual([]);
});
