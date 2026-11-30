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
const { demoPasswords } = require("../dist/seed/demo-credentials.js");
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

function login(email, candidate = password) {
  return fetch(baseUrl + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: candidate }),
  });
}

async function tokenFor(name) {
  const response = await login(
    name + "@crosscare.test",
    demoPasswords[name === "other" ? "customer" : name],
  );
  expect(response.status).toBe(200);
  return (await response.json()).accessToken;
}

test("fixed demo hashes match the public demo passwords", async () => {
  const {
    demoPasswordHashes,
  } = require("../dist/seed/demo-password-hashes.js");
  const { verifyPassword } = require("../dist/src/modules/auth/password.js");
  expect(Object.keys(demoPasswordHashes).sort()).toEqual(
    Object.keys(demoPasswords).sort(),
  );
  for (const [id, secret] of Object.entries(demoPasswords)) {
    expect(await verifyPassword(secret, demoPasswordHashes[id])).toBe(true);
    expect(await db.user.findUnique({ where: { id } })).toMatchObject({
      email: id + "@crosscare.test",
      passwordHash: demoPasswordHashes[id],
      isActive: true,
    });
  }
});

test("demo seed recreates edited or deleted demo accounts and leaves custom accounts alone", async () => {
  const { hashPassword } = require("../dist/src/modules/auth/password.js");
  const email = "manager@crosscare.test";
  await db.user.updateMany({
    where: { email },
    data: {
      passwordHash: await hashPassword(password),
      name: "Đã đổi tên",
      isActive: false,
    },
  });
  await db.user.deleteMany({ where: { id: "logistics" } });
  const custom = await db.user.findUnique({ where: { id: "customer-other" } });
  execFileSync(process.execPath, [require.resolve("tsx/cli"), "seed/seed.ts"], {
    env: { ...process.env, NODE_ENV: "test" },
  });
  expect((await login(email)).status).toBe(401);
  expect((await login(email, demoPasswords.manager)).status).toBe(200);
  expect(await db.user.findUnique({ where: { id: "manager" } })).toMatchObject({
    name: "Quản lý chất lượng",
    role: "MANAGER",
    isActive: true,
  });
  expect((await tokenFor("logistics")).length).toBeGreaterThan(0);
  expect(await db.user.findUnique({ where: { id: "customer-other" } })).toEqual(
    custom,
  );
});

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

function png(width, height, targetSize) {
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
  const chunks = [
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", imageHeader),
    chunk("IDAT", deflateSync(Buffer.alloc(height * (width + 1)))),
  ];
  const end = chunk("IEND", Buffer.alloc(0));
  if (targetSize) {
    const padding = Buffer.alloc(
      targetSize - Buffer.concat(chunks).length - end.length - 12,
      "x",
    );
    padding.write("padding\0");
    chunks.push(chunk("tEXt", padding));
  }
  return Buffer.concat([...chunks, end]);
}

test("TA isolates drafts, enforces image resolution and retains feedback per visual version", async () => {
  const [manager, customer, other] = await Promise.all(
    ["manager", "customer", "other"].map(tokenFor),
  );
  const admin = await tokenFor("admin");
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

  expect(
    (await post("ta/versions", manager, { name: "Manager", layout: "DETAIL" }))
      .status,
  ).toBe(403);
  const created = await post("ta/versions", admin, {
    name: "Trang gọn",
    layout: "COMPACT",
  });
  expect(created.status).toBe(201);
  const versionId = (await created.json()).id;
  const feedback = { versionId, issue: "BLURRY", score: 3, note: "Ảnh hơi mờ" };
  expect((await post(path + "/feedback", customer, feedback)).status).toBe(404);
  expect(
    (await post("ta/versions/" + versionId + "/activate", admin)).status,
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
  const admin = await tokenFor("admin");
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
  ).toBe(403);
  expect(
    (await post("cs/settings/PURCHASE", admin, { active: false })).status,
  ).toBe(201);
  expect((await post("cs/surveys", customer, purchase)).status).toBe(409);
  expect(
    (await post("cs/settings/PURCHASE", admin, { active: true })).status,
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
  const priority = (await getJson("cs/feedback", support)).find(
    (item) => item.surveyResponseId && item.orderId === "CC-1002",
  );
  expect(priority).toMatchObject({ needsReview: true, taskTitle: null });
  expect(
    (await getJson("notifications", support)).filter(
      (item) => item.feedbackId === priority.id,
    ),
  ).toHaveLength(1);
  const flagged = {
    orderId: "CC-1002",
    subject: "Góp ý bao bì",
    detail: "Nên có chỉ dẫn.",
    needsReview: true,
  };
  const [feedback, replay] = await Promise.all([
    post("cs/feedback", customer, flagged),
    post("cs/feedback", customer, flagged),
  ]);
  expect(feedback.status).toBe(201);
  const { id } = await feedback.json();
  expect(await replay.json()).toEqual({ id });
  for (const recipient of [manager, support]) {
    expect(
      (await getJson("notifications", recipient)).filter(
        (item) => item.feedbackId === id,
      ),
    ).toHaveLength(1);
  }
  const general = await post("cs/feedback", customer, {
    ...flagged,
    orderId: undefined,
    subject: "Góp ý chung cần xem xét",
  });
  expect(general.status).toBe(201);
  const generalId = (await general.json()).id;
  expect(
    (await getJson("notifications", manager)).filter(
      (item) => item.feedbackId === generalId,
    ),
  ).toEqual([expect.objectContaining({ orderId: null })]);
  expect(
    (await getJson("notifications", support)).some(
      (item) => item.feedbackId === generalId,
    ),
  ).toBe(false);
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
  expect((await post(order + "/verify", manager, wrong)).status).toBe(201);
  const verificationNotices = (await getJson("notifications", manager)).filter(
    (row) => row.orderId === "CC-1003" && row.relDestination === "VERIFICATION",
  );
  expect(verificationNotices).toHaveLength(1);
  const handoffNotices = (await getJson("notifications", logistics)).filter(
    (row) => row.orderId === "CC-1003",
  );
  expect(handoffNotices).toEqual([
    expect.objectContaining({ relDestination: "HANDOFF", ticketId: null }),
  ]);
  expect((await post(order + "/verification-ticket", logistics)).status).toBe(
    403,
  );
  expect((await post(order + "/verification-ticket", support)).status).toBe(
    404,
  );
  const conversions = await Promise.all([
    post(order + "/verification-ticket", manager),
    post(order + "/verification-ticket", manager),
  ]);
  expect(conversions.map(({ status }) => status)).toEqual([201, 201]);
  const [converted, sameTicket] = await Promise.all(
    conversions.map((response) => response.json()),
  );
  expect(sameTicket).toEqual(converted);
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
  const rechecked = (await getJson("rel/orders", manager)).find(
    (item) => item.id === "CC-1003",
  );
  expect(rechecked.verification).toMatchObject({
    alertActive: false,
    history: [
      expect.objectContaining({ matches: false, differences: ["Số lượng"] }),
      expect.objectContaining({ matches: false }),
      expect.objectContaining({ matches: true }),
    ],
  });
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
  const sellersBefore = await getJson("rel/sellers", manager);
  const kpiBefore = (await getJson("kpi/report", manager)).metrics.filter(
    (metric) => metric.id.startsWith("KPI_REL"),
  );
  const body = { result: "MISSING", detail: "Thiếu phụ kiện" };
  const reports = await Promise.all([
    post(receipt, customer, body),
    post(receipt, customer, body),
  ]);
  expect(reports.map(({ status }) => status)).toEqual([201, 201]);
  const [reported, replayed] = await Promise.all(
    reports.map((response) => response.json()),
  );
  expect(reported).toEqual({
    reviewStatus: "PENDING",
    ticketId: expect.any(String),
  });
  expect(replayed).toEqual(reported);
  expect(
    (await getJson("res/tickets", support)).find(
      (ticket) => ticket.id === reported.ticketId,
    ),
  ).toMatchObject({
    orderId: "CC-1002",
    status: "OPEN",
    messages: [expect.objectContaining({ text: body.detail })],
    options: [],
  });
  for (const recipient of [customer, support, manager]) {
    expect(
      (await getJson("notifications", recipient)).filter(
        (notice) => notice.ticketId === reported.ticketId,
      ),
    ).toHaveLength(1);
  }
  expect(
    (await getJson("notifications", logistics)).some(
      (notice) => notice.ticketId === reported.ticketId,
    ),
  ).toBe(false);
  expect((await post(receipt, await tokenFor("other"), body)).status).toBe(404);
  expect(
    (await post(receipt, customer, { result: "CORRECT", detail: "" })).status,
  ).toBe(409);
  expect((await authenticated("rel/sellers", customer)).status).toBe(403);
  expect(await getJson("rel/sellers", manager)).toEqual(sellersBefore);
  expect(
    (await getJson("kpi/report", manager)).metrics.filter((metric) =>
      metric.id.startsWith("KPI_REL"),
    ),
  ).toEqual(kpiBefore);
});

test("SEC keeps choices versioned and incident details restricted to the owner and managers", async () => {
  await db.user.update({
    where: { id: "customer-other" },
    data: { isActive: true },
  });
  const [customer, other, manager, support] = await Promise.all(
    ["customer", "other", "manager", "support"].map(tokenFor),
  );
  const admin = await tokenFor("admin");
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
  expect((await post("sec/policies", manager, change)).status).toBe(403);
  expect((await post("sec/policies", admin, change)).status).toBe(201);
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
  const duplicate = await post("sec/incidents", customer, {
    subject: "Thông tin hiển thị",
    description: "Cần xác minh dữ liệu hiển thị.",
  });
  expect(duplicate.status).toBe(201);
  expect(await duplicate.json()).toEqual({ id });
  const incidentNotices = async (token) =>
    (await getJson("notifications", token)).filter(
      (item) => item.incidentId === id,
    );
  expect(await incidentNotices(manager)).toEqual([
    expect.objectContaining({ orderId: null }),
  ]);
  expect(await incidentNotices(support)).toEqual([]);
  expect(await incidentNotices(other)).toEqual([]);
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
  expect(await incidentNotices(customer)).toHaveLength(3);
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
  expect(
    (await login("other@crosscare.test", demoPasswords.customer)).status,
  ).toBe(401);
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
  expect(
    (await getJson("notifications", logistics)).filter(
      (notice) => notice.orderId === "CC-1001",
    ),
  ).toEqual([
    expect.objectContaining({ shipmentLink: true, surveyKind: null }),
  ]);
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
  const ticketNotices = async (token) =>
    (await getJson("notifications", token))
      .filter((notice) => notice.ticketId === id)
      .map(({ text }) => text);
  expect(await ticketNotices(manager)).toEqual([
    "Hồ sơ hỗ trợ mới có bằng chứng.",
  ]);
  expect(
    (await post(path + "/messages", staff, { text: "Chưa được phân công" }))
      .status,
  ).toBe(404);
  expect((await authenticated("res/tickets", logistics)).status).toBe(403);
  expect(
    (await post(path + "/assignee", manager, { assigneeId: "support" })).status,
  ).toBe(201);
  expect(
    (await post(path + "/assignee", manager, { assigneeId: "support" })).status,
  ).toBe(201);
  expect(
    (
      await post(path + "/messages", customer, {
        text: "Bổ sung mô tả",
        evidence: true,
      })
    ).status,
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
  expect(await ticketNotices(staff)).toEqual(
    expect.arrayContaining([
      "Có bằng chứng mới trong hồ sơ hỗ trợ.",
      "Khách đã chọn phương án phục hồi.",
      "Khách đã từ chối phương án phục hồi.",
    ]),
  );
  expect(
    (await ticketNotices(staff)).filter(
      (text) => text === "Bạn được phân công một hồ sơ hỗ trợ.",
    ),
  ).toHaveLength(1);
  expect(
    (await ticketNotices(manager)).filter(
      (text) => text === "Có phương án phục hồi chờ phê duyệt.",
    ),
  ).toHaveLength(2);
  expect(await ticketNotices(logistics)).toEqual([]);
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
  const admin = await tokenFor("admin");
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
    (await post("kpi/targets/KPI_RES01", manager, { value: 0.5 })).status,
  ).toBe(403);
  expect(
    (await post("kpi/targets/KPI_RES01", admin, { value: 1.1 })).status,
  ).toBe(400);
  expect(
    (await post("kpi/targets/NO_SUCH_ID", admin, { value: 0 })).status,
  ).toBe(404);
  // Research-variable codes are not KPI codes.
  expect((await post("kpi/targets/RES1", admin, { value: 0.5 })).status).toBe(
    404,
  );
  expect(
    (await post("kpi/targets/KPI_RES01", admin, { value: 0.5 })).status,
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
  const at = (minutes) => new Date(start.getTime() + minutes * 60000);
  await db.transaction(async (tx) => {
    await tx.accessReview.updateMany({
      where: { id: { in: reviewIds } },
      data: { createdAt: start },
    });
    // A target saved while KPI_CS01 was a percentage no longer applies.
    await tx.kpiTarget.upsert({
      where: { id: "KPI_CS01" },
      create: { id: "KPI_CS01", value: 0.8 },
      update: { value: 0.8 },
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
          route: "CN-HCM",
          createdAt: new Date(start.getTime() - 2 * day),
          estimatedDeliveryAt: start,
          committedDeliveryAt: start,
        },
        {
          ...delivered,
          id: "KPI-B",
          route: "CN-HCM",
          createdAt: new Date(start.getTime() - 4 * day),
          estimatedDeliveryAt: start,
          committedDeliveryAt: new Date(start.getTime() - day),
        },
        // Delivered later on the committed day: on time at day level.
        {
          ...delivered,
          id: "KPI-E",
          route: "CN-HN",
          createdAt: new Date(start.getTime() - day),
          deliveredAt: at(20 * 60),
          estimatedDeliveryAt: start,
          committedDeliveryAt: start,
        },
        // History before KPI-02: ETA, alert and verification without the
        // recorded commitment, route, detection time or review time.
        {
          ...delivered,
          id: "KPI-LEGACY",
          createdAt: new Date(start.getTime() - 3 * day),
          estimatedDeliveryAt: start,
          delayAlertId: "kpi-legacy-alert",
        },
        { ...delivered, id: "KPI-P", createdAt: start },
        {
          ...order,
          id: "KPI-C",
          status: "CONFIRMED",
          createdAt: start,
          delayAlertId: "kpi-alert-c",
          delayAlertRaisedAt: start,
        },
        {
          ...order,
          id: "KPI-D",
          status: "CONFIRMED",
          createdAt: start,
          delayAlertId: "kpi-alert-d",
          delayAlertRaisedAt: at(120),
        },
        {
          ...delivered,
          id: "KPI-OUT",
          route: "CN-HCM",
          createdAt: next,
          deliveredAt: next,
        },
      ],
    });
    await tx.serviceNotification.createMany({
      data: [
        {
          orderId: "KPI-C",
          recipientId: "customer",
          text: "Cập nhật chủ động",
          proactive: true,
          createdAt: at(60),
        },
        // Sent before the risk was detected: not an update about it.
        {
          orderId: "KPI-D",
          recipientId: "customer",
          text: "Cập nhật cũ",
          proactive: true,
          createdAt: start,
        },
        {
          orderId: "KPI-D",
          recipientId: "customer",
          text: "Cập nhật tự động",
          createdAt: at(180),
        },
        {
          orderId: "KPI-LEGACY",
          recipientId: "customer",
          text: "Cập nhật chủ động cũ",
          proactive: true,
          createdAt: start,
        },
      ],
    });
    await tx.orderReceipt.createMany({
      data: [
        { orderId: "KPI-A", result: "CORRECT", detail: "", createdAt: start },
        {
          orderId: "KPI-B",
          result: "WRONG",
          reviewStatus: "VERIFIED",
          reviewedAt: start,
          ticketId: "kpi-verified-ticket",
          detail: "Sai hàng",
          createdAt: start,
        },
        {
          orderId: "KPI-E",
          result: "MISSING",
          reviewStatus: "DISMISSED",
          reviewedAt: start,
          detail: "Không xác nhận",
          createdAt: start,
        },
        {
          orderId: "KPI-LEGACY",
          result: "MISSING",
          reviewStatus: "VERIFIED",
          ticketId: "kpi-legacy-ticket",
          detail: "Thiếu hàng",
          createdAt: start,
        },
        {
          orderId: "KPI-P",
          result: "WRONG",
          reviewStatus: "PENDING",
          ticketId: "kpi-pending-ticket",
          detail: "Chờ xác minh",
          createdAt: start,
        },
      ],
    });
    const message = (authorId, minutes) => ({
      authorId,
      text: "Trao đổi " + minutes,
      createdAt: at(minutes),
    });
    const option = (costVnd, status = "ACCEPTED") => ({
      kind: "RESHIP",
      description: "Gửi lại",
      costVnd,
      status,
    });
    const support = await tx.supportTicket.create({
      data: {
        id: "kpi-verified-ticket",
        orderId: "KPI-B",
        subject: "Khắc phục lỗi",
        incident: "RECEIPT",
        status: "RESOLVED",
        createdAt: start,
        resolvedAt: start,
        options: { create: option(45000) },
        messages: {
          create: [message("customer", 1), message("manager", 2)],
        },
      },
    });
    // Legacy ticket without an incident tag still counts through its link.
    const legacy = await tx.supportTicket.create({
      data: {
        id: "kpi-legacy-ticket",
        orderId: "KPI-LEGACY",
        subject: "Thiếu hàng",
        status: "RESOLVED",
        createdAt: start,
        resolvedAt: start,
        options: { create: option(15000) },
        messages: {
          create: [
            message("customer", 1),
            message("customer", 2),
            message("support", 3),
            message("customer", 4),
          ],
        },
      },
    });
    await tx.supportTicket.create({
      data: {
        orderId: "KPI-C",
        subject: "Chủ động",
        incident: "DELAY",
        createdAt: start,
        messages: { create: message("manager", 1) },
      },
    });
    await tx.supportTicket.create({
      data: {
        id: "kpi-pending-ticket",
        orderId: "KPI-P",
        subject: "Chờ xác minh",
        incident: "RECEIPT",
        createdAt: start,
        options: { create: option(10000, "APPROVED") },
        messages: { create: message("customer", 1) },
      },
    });
    await tx.supportTicket.create({
      data: {
        orderId: "KPI-A",
        subject: "Câu hỏi chung",
        createdAt: start,
        options: { create: option(5000, "APPROVED") },
        messages: { create: message("customer", 1) },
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
          SEC1: 5,
          SEC2: 5,
          SEC3: 4,
          SEC4: 2,
          SEC5: 1,
          TIM2: 2,
          TIM4: 5,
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
          satisfaction: 1,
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
          userId: "customer",
          kind: "SUPPORT",
          contextKey: legacy.id,
          ticketId: legacy.id,
          satisfaction: 5,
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
    // C updated after detection; D only before it; the legacy alert has no
    // detection time and stays outside the sample.
    KPI_RES01: [0.5, 2],
    // Verified receipt, legacy linked receipt and delay incident are eligible;
    // the pending receipt and the general question are not.
    KPI_RES02: [2 / 3, 3],
    // 1 contact + 2 contacts over two resolved tickets.
    KPI_RES03: [1.5, 2],
    // A correct, E dismissed, B verified error; the unreviewed legacy and the
    // pending report are outside the sample.
    KPI_REL01: [2 / 3, 3],
    KPI_REL02: [1 / 3, 3],
    KPI_REL03: [30000, 2],
    KPI_SEC01: [0.5, 2],
    KPI_SEC02: [1, 2],
    KPI_SEC03: [4, 1],
    // A and E on the committed day, B late; legacy has no commitment.
    KPI_TIM01: [2 / 3, 3],
    KPI_TIM02: [1, 2],
    KPI_TIM03: [2, 1],
    KPI_TA01: [0.5, 2],
    KPI_TA02: [0.5, 2],
    KPI_TA03: [2.5, 1],
    KPI_CS01: [3.5, 2],
    KPI_CS02: [4, 2],
    KPI_CS03: [3, 1],
  });
  expect(report.questionnaire).toMatchObject({
    id: "DEMO-2026-11",
    official: false,
  });
  expect(report.metrics.find((row) => row.id === "KPI_SEC03")).toMatchObject({
    module: "SEC",
    variables: ["SEC1", "SEC2", "SEC3", "SEC4"],
  });
  expect(report.metrics.find((row) => row.id === "KPI_TIM02")).toMatchObject({
    breakdown: [
      { route: "CN-HCM", sample: 2, value: 1 },
      { route: "CN-HN", sample: 1, value: null },
    ],
  });
  expect(report.metrics.find((row) => row.id === "KPI_CS01")).toMatchObject({
    unit: "score",
    target: 4,
    targetSource: "SUGGESTED",
    status: "NOT_MET",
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
    sample: 0,
    status: "INSUFFICIENT",
    breakdown: [{ route: "CN-HCM", sample: 1, value: null }],
  });
  expect(one.metrics.find((row) => row.id === "KPI_TIM01")).toMatchObject({
    value: null,
    sample: 0,
    status: "INSUFFICIENT",
  });
  await db.kpiTarget.updateMany({
    where: { id: "KPI_CS01" },
    data: { value: 4 },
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

test("REL reuses an exactly matching open support ticket without merging a different issue", async () => {
  const customer = await tokenFor("customer");
  const id = "REL-EXISTING-TICKET";
  await db.order.create({
    data: {
      id,
      status: "DELIVERED",
      deliveredAt: new Date(),
      customerId: "customer-demo",
      productId: "BAG",
      supportId: "support",
      totalVnd: 1,
    },
  });
  const detail = "Nhận nhầm phiên bản sản phẩm";
  const open = async (text) => {
    const result = await post(`res/orders/${id}/tickets`, customer, {
      subject: "Khách báo nhận sai hàng",
      text,
    });
    expect(result.status).toBe(201);
    return (await result.json()).id;
  };
  const correctTicket = await open(detail);
  const unrelated = await open("Nhận nhầm màu sản phẩm khác trong đơn");
  const report = await post(`rel/orders/${id}/receipt`, customer, {
    result: "WRONG",
    detail,
  });
  expect(report.status).toBe(201);
  expect(await report.json()).toEqual({
    ticketId: correctTicket,
    reviewStatus: "PENDING",
  });
  expect(
    (await getJson("res/tickets", customer))
      .filter((ticket) => ticket.orderId === id)
      .map((ticket) => ticket.id)
      .sort(),
  ).toEqual([correctTicket, unrelated].sort());
});

test("RES records one explicit receipt verdict on the linked REL report and counts only linked recovery", async () => {
  const [customer, support, manager, logistics] = await Promise.all(
    ["customer", "support", "manager", "logistics"].map(tokenFor),
  );
  const id = "RES-REL-REVIEW";
  const otherId = id + "-DISMISSED";
  for (const orderId of [id, otherId]) {
    await db.order.create({
      data: {
        id: orderId,
        status: "DELIVERED",
        deliveredAt: new Date(),
        customerId: "customer-demo",
        productId: "BAG",
        supportId: "support",
        totalVnd: 1,
      },
    });
  }
  const report = async (orderId) => {
    const result = await post(`rel/orders/${orderId}/receipt`, customer, {
      result: "MISSING",
      detail: "Thiếu sản phẩm",
    });
    expect(result.status).toBe(201);
    return (await result.json()).ticketId;
  };
  const ticketId = await report(id);
  const dismissed = await report(otherId);
  const unrelated = await db.supportTicket.create({
    data: { orderId: id, subject: "Sự cố khác", assigneeId: "support" },
  });
  const review = (ticket) => `res/tickets/${ticket}/receipt-review`;
  const confirm = {
    decision: "VERIFIED",
    note: "Đối chiếu danh sách đóng gói với nội dung phản ánh",
  };
  expect((await post(review(ticketId), customer, confirm)).status).toBe(403);
  expect((await post(review(ticketId), logistics, confirm)).status).toBe(403);
  expect((await post(review(unrelated.id), support, confirm)).status).toBe(404);
  expect(
    (await post(review(ticketId), support, { ...confirm, note: " " })).status,
  ).toBe(400);

  for (const [ticket, costVnd] of [
    [ticketId, 23000],
    [unrelated.id, 90000],
  ]) {
    await db.supportTicket.update({
      where: { id: ticket },
      data: { status: "RESOLVED", resolvedAt: new Date() },
    });
    await db.recoveryOption.create({
      data: {
        ticketId: ticket,
        kind: "RESHIP",
        status: "ACCEPTED",
        costVnd,
        description: "Phương án đã được xử lý",
      },
    });
  }
  const metrics = async () => (await getJson("kpi/report", manager)).metrics;
  const metric = (rows, suffix) =>
    rows.find((row) => row.id === "KPI_REL" + suffix);
  const before = await metrics();
  expect(
    (await getJson("rel/orders", customer)).find((row) => row.id === id).receipt
      .reviewStatus,
  ).toBe("PENDING");
  const calls = await Promise.all([
    post(review(ticketId), support, confirm),
    post(review(ticketId), support, confirm),
  ]);
  expect(calls.map(({ status }) => status)).toEqual([201, 201]);
  expect(
    (
      await post(review(ticketId), manager, {
        decision: "DISMISSED",
        note: "Kết luận khác",
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post(review(dismissed), manager, {
        decision: "DISMISSED",
        note: "Đối chiếu không xác nhận sai sót",
      })
    ).status,
  ).toBe(201);
  const rows = await getJson("rel/orders", customer);
  expect(rows.find((row) => row.id === id).receipt).toMatchObject({
    reviewStatus: "VERIFIED",
    reviewedAt: expect.any(String),
  });
  expect(rows.find((row) => row.id === otherId).receipt.reviewStatus).toBe(
    "DISMISSED",
  );
  expect(
    await db.orderReceipt.findUnique({ where: { orderId: id } }),
  ).toMatchObject({ reviewedById: "support", reviewNote: confirm.note });
  const customerTicket = (await getJson("res/tickets", customer)).find(
    (row) => row.id === ticketId,
  );
  expect(customerTicket.receiptReview).not.toHaveProperty("reviewNote");
  expect(
    (await getJson("res/tickets", support)).find((row) => row.id === ticketId)
      .receiptReview.reviewNote,
  ).toBe(confirm.note);
  for (const recipient of [customer, manager]) {
    expect(
      (await getJson("notifications", recipient)).filter(
        (notice) =>
          notice.ticketId === ticketId && notice.text.startsWith("Đã xác minh"),
      ),
    ).toHaveLength(1);
  }
  const after = await metrics();
  // REL02 counts every concluded report: one verified and one dismissed.
  expect(metric(after, "02").sample).toBe(metric(before, "02").sample + 2);
  // REL03 averages per verified incident: one more incident adding 23 000 VND.
  const total = (row) => (row.value ?? 0) * row.sample;
  expect(metric(after, "03").sample).toBe(metric(before, "03").sample + 1);
  expect(total(metric(after, "03"))).toBeCloseTo(
    total(metric(before, "03")) + 23000,
  );
});

test("RES invites the owner to one support survey after completing an eligible ticket", async () => {
  const [customer, other, manager, logistics] = await Promise.all(
    ["customer", "other", "manager", "logistics"].map(tokenFor),
  );
  const admin = await tokenFor("admin");
  const orderId = "RES-CS-SURVEY";
  await db.order.create({
    data: {
      id: orderId,
      customerId: "customer-demo",
      productId: "BAG",
      status: "DELIVERED",
      totalVnd: 1,
    },
  });
  const makeTicket = (subject, status) =>
    db.supportTicket.create({
      data: { orderId, subject, status, assigneeId: "support" },
    });
  const open = await makeTicket("Chưa có phương án", "OPEN");
  const eligible = await makeTicket("Có phương án", "ACCEPTED");
  const closedSurvey = await makeTicket("Khảo sát tắt", "ACCEPTED");
  const resolve = (ticket, token) =>
    post(`res/tickets/${ticket.id}/resolve`, token);
  const survey = (ticket, token) =>
    post("cs/surveys", token, {
      kind: "SUPPORT",
      contextId: ticket.id,
      satisfaction: 5,
      effort: 4,
    });
  const notices = async (token, ticket) =>
    (await getJson("notifications", token)).filter(
      (notice) => notice.ticketId === ticket.id,
    );

  expect((await resolve(open, manager)).status).toBe(404);
  expect((await resolve(eligible, customer)).status).toBe(403);
  expect((await resolve(eligible, logistics)).status).toBe(403);
  expect((await survey(eligible, customer)).status).toBe(404);
  const completions = await Promise.all([
    resolve(eligible, manager),
    resolve(eligible, manager),
  ]);
  const statuses = completions.map(({ status }) => status).sort();
  expect(statuses[0]).toBe(201);
  expect([404, 409]).toContain(statuses[1]);
  expect(await notices(customer, eligible)).toEqual([
    expect.objectContaining({ surveyKind: "SUPPORT", orderId }),
  ]);
  expect(await notices(other, eligible)).toEqual([]);
  expect(await notices(manager, eligible)).toEqual([]);
  expect((await survey(eligible, other)).status).toBe(404);
  const submissions = await Promise.all([
    survey(eligible, customer),
    survey(eligible, customer),
  ]);
  expect(submissions.map(({ status }) => status).sort()).toEqual([201, 409]);

  expect(
    (await post("cs/settings/SUPPORT", admin, { active: false })).status,
  ).toBe(201);
  try {
    expect((await resolve(closedSurvey, manager)).status).toBe(201);
    expect(await notices(customer, closedSurvey)).toEqual([
      expect.objectContaining({ surveyKind: null }),
    ]);
    expect((await survey(closedSurvey, customer)).status).toBe(409);
  } finally {
    await post("cs/settings/SUPPORT", admin, { active: true });
  }
});

test("notification unread count includes entries beyond the latest 50 and read-all stays scoped", async () => {
  const [other, manager] = await Promise.all([
    tokenFor("other"),
    tokenFor("manager"),
  ]);
  const count = (token) => getJson("notifications/unread-count", token);
  const baseline = await count(manager);
  expect((await post("notifications/read-all", other)).status).toBe(201);
  await db.serviceNotification.createMany({
    data: Array.from({ length: 55 }, (_, index) => ({
      recipientId: "customer-other",
      text: "Unread test " + index,
    })),
  });
  expect(await count(other)).toEqual({ count: 55 });
  const recent = await getJson("notifications", other);
  expect(recent).toHaveLength(50);
  const pages = await Promise.all(
    [1, 2, 3, 4].map((page) =>
      getJson("notifications/inbox?filter=unread&page=" + page, other),
    ),
  );
  expect(pages.map(({ items }) => items.length)).toEqual([15, 15, 15, 10]);
  expect(pages.map(({ hasNext }) => hasNext)).toEqual([
    true,
    true,
    true,
    false,
  ]);
  const ids = pages.flatMap(({ items }) => items.map(({ id }) => id));
  expect(new Set(ids).size).toBe(55);
  const managerInbox = await getJson("notifications/inbox", manager);
  expect(managerInbox.items.some(({ id }) => ids.includes(id))).toBe(false);
  expect(
    (await authenticated("notifications/inbox?page=-1", other)).status,
  ).toBe(400);

  expect(
    (await post(`notifications/${recent[0].id}/read`, manager)).status,
  ).toBe(201);
  expect(await count(other)).toEqual({ count: 55 });
  expect((await post(`notifications/${recent[0].id}/read`, other)).status).toBe(
    201,
  );
  expect(await count(other)).toEqual({ count: 54 });
  expect((await post("notifications/read-all", other)).status).toBe(201);
  expect(await count(other)).toEqual({ count: 0 });
  expect(await count(manager)).toEqual(baseline);
});

test("RES accepts scoped evidence, rejects invalid files and keeps image data out of the ticket list", async () => {
  const [customer, other, staff, manager, logistics] = await Promise.all(
    ["customer", "other", "support", "manager", "logistics"].map(tokenFor),
  );
  const ticket = await db.supportTicket.create({
    data: {
      orderId: "CC-1002",
      subject: "Kiểm tra hình ảnh",
      assigneeId: "support",
    },
  });
  const wrongTicket = await db.supportTicket.create({
    data: { orderId: "CC-1002", subject: "Hồ sơ khác" },
  });
  const path = `res/tickets/${ticket.id}`;
  const upload = (token, content, target = path) => {
    const body = new FormData();
    body.set("text", "Ảnh kiện hàng nhận được");
    if (content)
      body.set(
        "image",
        new Blob([content], { type: "image/png" }),
        "evidence.png",
      );
    return fetch(baseUrl + "/api/" + target + "/evidence", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body,
    });
  };
  const picture = png(32, 24);
  expect((await upload(customer)).status).toBe(400);
  expect((await upload(customer, Buffer.from("not an image"))).status).toBe(
    400,
  );
  expect(
    (await upload(customer, Buffer.alloc(2 * 1024 * 1024 + 1))).status,
  ).toBe(413);
  expect((await upload(other, picture)).status).toBe(404);
  expect(
    (await upload(staff, picture, `res/tickets/${wrongTicket.id}`)).status,
  ).toBe(404);
  expect((await upload(logistics, picture)).status).toBe(403);
  expect((await upload(customer, picture)).status).toBe(201);
  const stored = (await getJson("res/tickets", customer)).find(
    (row) => row.id === ticket.id,
  );
  expect(stored.messages).toEqual([
    expect.objectContaining({
      imageMime: "image/png",
      evidence: true,
      text: "Ảnh kiện hàng nhận được",
    }),
  ]);
  const [message] = stored.messages;
  expect(message).not.toHaveProperty("image");
  const imagePath = `${path}/messages/${message.id}/image`;
  for (const viewer of [customer, staff, manager]) {
    const response = await authenticated(imagePath, viewer);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(Buffer.from(await response.arrayBuffer())).toEqual(picture);
  }
  expect((await authenticated(imagePath, other)).status).toBe(404);
  expect((await authenticated(imagePath, logistics)).status).toBe(403);
  expect((await fetch(baseUrl + "/api/" + imagePath)).status).toBe(401);
  expect(
    (
      await authenticated(
        `res/tickets/${wrongTicket.id}/messages/${message.id}/image`,
        customer,
      )
    ).status,
  ).toBe(404);
  for (const recipient of [staff, manager]) {
    expect(
      (await getJson("notifications", recipient)).filter(
        (row) =>
          row.ticketId === ticket.id &&
          row.text.startsWith("Có ảnh bằng chứng"),
      ),
    ).toHaveLength(1);
  }
  expect((await upload(customer, png(32, 24, 2 * 1024 * 1024))).status).toBe(
    201,
  );
  await db.supportTicket.update({
    where: { id: ticket.id },
    data: { status: "RESOLVED" },
  });
  expect((await upload(customer, picture)).status).toBe(404);
  expect((await authenticated(imagePath, customer)).status).toBe(200);
});

test("only Admin can manage accounts and existing tokens follow status and role changes", async () => {
  const [admin, manager, staff, customer] = await Promise.all(
    ["admin", "manager", "support", "customer"].map(tokenFor),
  );
  const path = "admin/users";
  const account = {
    email: "New-Account@crosscare.test",
    name: "Tài khoản quản trị thử",
    role: "CUSTOMER",
    password,
  };
  expect((await authenticated(path, manager)).status).toBe(403);
  for (const token of [manager, staff, customer])
    expect((await post(path, token, account)).status).toBe(403);
  const created = await post(path, admin, account);
  expect(created.status).toBe(201);
  const row = await created.json();
  expect(row).toEqual({
    id: expect.any(String),
    name: account.name,
    role: "CUSTOMER",
    email: account.email.toLowerCase(),
    isActive: true,
  });
  expect(
    await db.customer.findUnique({ where: { userId: row.id } }),
  ).toMatchObject({ userId: row.id });
  expect(
    (await post(path, admin, { ...account, email: row.email })).status,
  ).toBe(409);
  expect(
    (await getJson(path, admin)).find((item) => item.id === row.id),
  ).toEqual(row);
  const userToken = await tokenFor("new-account");
  const edit = {
    email: row.email,
    name: "Tên đã sửa",
    role: "MANAGER",
    isActive: true,
  };
  expect((await post(path + "/" + row.id, manager, edit)).status).toBe(403);
  expect((await post(path + "/" + row.id, admin, edit)).status).toBe(201);
  expect(await getJson("auth/me", userToken)).toMatchObject({
    role: "MANAGER",
    name: edit.name,
  });
  expect(
    (await post(path + "/" + row.id, admin, { ...edit, isActive: false }))
      .status,
  ).toBe(201);
  expect((await authenticated("auth/me", userToken)).status).toBe(401);
  expect((await login(row.email)).status).toBe(401);
  expect((await post(path + "/" + row.id, admin, edit)).status).toBe(201);
  expect((await login(row.email)).status).toBe(200);
  expect(
    (
      await post(path + "/admin", admin, {
        ...edit,
        email: "admin@crosscare.test",
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post(path + "/support", admin, {
        ...edit,
        email: "support@crosscare.test",
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post(path + "/customer", admin, {
        ...edit,
        email: "customer@crosscare.test",
      })
    ).status,
  ).toBe(409);
  expect(
    (await post(path + "/" + row.id, admin, { ...edit, role: "ADMIN" })).status,
  ).toBe(201);
  const competing = await Promise.all([
    post(path + "/" + row.id, admin, edit),
    post(path + "/admin", userToken, {
      ...edit,
      email: "admin@crosscare.test",
      name: "Quản trị viên",
    }),
  ]);
  expect(competing.map(({ status }) => status).sort()).toEqual([201, 403]);
  expect(
    await db.user.findMany({
      where: { role: "ADMIN", isActive: true },
      select: { id: true },
    }),
  ).toHaveLength(1);
  // Either request may win the race; restore the seeded Admin so later tests
  // run against the same accounts.
  await db.user.updateMany({
    where: { id: "admin" },
    data: { role: "ADMIN", isActive: true },
  });
});

test("Admin deletes accounts without business data and keeps linked accounts", async () => {
  const [admin, manager] = await Promise.all(
    ["admin", "manager"].map(tokenFor),
  );
  const remove = (id, token) =>
    fetch(baseUrl + "/api/admin/users/" + id, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token },
    });
  const created = await post("admin/users", admin, {
    email: "delete-me@crosscare.test",
    name: "Tài khoản xóa thử",
    role: "CUSTOMER",
    password,
  });
  expect(created.status).toBe(201);
  const { id } = await created.json();
  await db.serviceNotification.create({
    data: { id: randomUUID(), recipientId: id, text: "Thông báo thử" },
  });
  const userToken = await tokenFor("delete-me");

  expect((await remove(id, manager)).status).toBe(403);
  expect((await remove(id, userToken)).status).toBe(403);
  expect((await remove("admin", admin)).status).toBe(409);
  expect((await remove("missing-account", admin)).status).toBe(404);
  for (const linked of ["support", "logistics", "customer"])
    expect((await remove(linked, admin)).status).toBe(409);

  expect((await remove(id, admin)).status).toBe(204);
  expect(await db.user.findUnique({ where: { id } })).toBeNull();
  expect(await db.customer.findUnique({ where: { userId: id } })).toBeNull();
  expect(
    await db.serviceNotification.findMany({ where: { recipientId: id } }),
  ).toHaveLength(0);
  expect((await authenticated("auth/me", userToken)).status).toBe(401);
  expect((await login("delete-me@crosscare.test")).status).toBe(401);
  expect((await remove(id, admin)).status).toBe(404);
  for (const kept of ["support", "logistics", "customer"])
    expect(await db.user.findUnique({ where: { id: kept } })).not.toBeNull();
});

test("only Admin manages master data without rewriting order history", async () => {
  const [admin, manager, staff, logistics, customer] = await Promise.all(
    ["admin", "manager", "support", "logistics", "customer"].map(tokenFor),
  );
  for (const token of [manager, staff, logistics, customer]) {
    expect((await authenticated("admin/orders", token)).status).toBe(403);
    expect((await post("admin/sellers", token, { name: "X" })).status).toBe(
      403,
    );
  }

  const seller = await post("admin/sellers", admin, { name: " Nhà bán mới " });
  expect(seller.status).toBe(201);
  const sellerRow = await seller.json();
  expect(sellerRow).toMatchObject({ name: "Nhà bán mới", isActive: true });
  expect(
    (
      await post("admin/products", admin, {
        sku: "bad sku",
        name: "Sai",
        sellerId: sellerRow.id,
      })
    ).status,
  ).toBe(400);
  const product = { sku: "LAMP-01", name: "Đèn bàn", sellerId: sellerRow.id };
  const created = await post("admin/products", admin, product);
  expect(created.status).toBe(201);
  const productRow = await created.json();
  expect((await post("admin/products", admin, product)).status).toBe(409);
  const listed = await getJson("admin/products", admin);
  expect(listed.find((item) => item.sku === "BAG")).toMatchObject({
    isActive: true,
    seller: { id: "seller-demo", isActive: true },
  });

  // Products with orders keep SKU and seller; the name may still change.
  const bag = { sku: "BAG", name: "Túi đeo chéo", sellerId: "seller-demo" };
  expect(
    (
      await post("admin/products/BAG", admin, {
        ...bag,
        sku: "BAG-2",
        isActive: true,
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post("admin/products/BAG", admin, {
        ...bag,
        sellerId: sellerRow.id,
        isActive: true,
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post("admin/products/" + productRow.id, admin, {
        ...product,
        sku: "LAMP-02",
        isActive: true,
      })
    ).status,
  ).toBe(201);

  const order = {
    customerId: "customer-demo",
    productId: productRow.id,
    variant: "Trắng",
    quantity: 2,
    recipientRef: "RCV-01",
    route: "CN-HCM",
    totalVnd: 250000,
    deliveryMethod: "EXPRESS",
    supportId: "support",
    logisticsId: "logistics",
  };
  expect(
    (await post("admin/orders", admin, { ...order, variant: "" })).status,
  ).toBe(400);
  for (const route of [undefined, "HCM", "cn hcm"])
    expect(
      (await post("admin/orders", admin, { ...order, route })).status,
    ).toBe(400);
  expect(
    (await post("admin/orders", admin, { ...order, status: "DELIVERED" }))
      .status,
  ).toBe(400);
  expect(
    (await post("admin/orders", admin, { ...order, supportId: "customer" }))
      .status,
  ).toBe(409);

  // Archived sellers block new orders for their products.
  expect(
    (
      await post("admin/sellers/" + sellerRow.id, admin, {
        name: sellerRow.name,
        isActive: false,
      })
    ).status,
  ).toBe(201);
  expect((await post("admin/orders", admin, order)).status).toBe(409);
  expect(
    (
      await post("admin/products", admin, {
        ...product,
        sku: "LAMP-03",
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post("admin/sellers/" + sellerRow.id, admin, {
        name: sellerRow.name,
        isActive: true,
      })
    ).status,
  ).toBe(201);

  const before = Date.now();
  const response = await post("admin/orders", admin, order);
  expect(response.status).toBe(201);
  const { id } = await response.json();
  const stored = await db.order.findUniqueOrThrow({
    where: { id },
    select: {
      status: true,
      estimatedDeliveryAt: true,
      committedDeliveryAt: true,
      route: true,
      shipmentEvents: { select: { status: true } },
    },
  });
  expect(stored.status).toBe("CONFIRMED");
  expect(stored.route).toBe("CN-HCM");
  expect(stored.committedDeliveryAt).toEqual(stored.estimatedDeliveryAt);
  expect(stored.shipmentEvents).toEqual([{ status: "CONFIRMED" }]);
  expect(stored.estimatedDeliveryAt.getTime()).toBeGreaterThanOrEqual(
    before + 2 * 86400000,
  );
  expect((await getJson("orders", customer)).map((item) => item.id)).toContain(
    id,
  );
  for (const token of [customer, staff, logistics])
    expect(
      (await getJson("notifications", token)).some(
        (notice) => notice.orderId === id && notice.shipmentLink,
      ),
    ).toBe(true);

  const edit = {
    productId: productRow.id,
    variant: "Đen",
    quantity: 1,
    recipientRef: "RCV-02",
    route: "CN-HCM",
    totalVnd: 125000,
    supportId: null,
    logisticsId: "logistics",
  };
  expect(
    (await post("admin/orders/" + id, admin, { ...edit, status: "IN_TRANSIT" }))
      .status,
  ).toBe(400);
  expect((await post("admin/orders/" + id, admin, edit)).status).toBe(201);
  expect(
    await db.order.findUniqueOrThrow({
      where: { id },
      select: { variant: true, supportId: true, status: true },
    }),
  ).toEqual({ variant: "Đen", supportId: null, status: "CONFIRMED" });
  expect(
    (
      await post("admin/products/" + productRow.id, admin, {
        ...product,
        sku: "LAMP-04",
        isActive: true,
      })
    ).status,
  ).toBe(409);

  // Once REL history exists only the assignment may change.
  await db.orderCorrection.create({
    data: { orderId: id, variant: "Đỏ", quantity: 1, recipientRef: "RCV-02" },
  });
  expect(
    (await post("admin/orders/" + id, admin, { ...edit, quantity: 3 })).status,
  ).toBe(409);
  expect(
    (await post("admin/orders/" + id, admin, { ...edit, supportId: "support" }))
      .status,
  ).toBe(201);
  expect(
    (await getJson("admin/orders", admin)).find((item) => item.id === id),
  ).toMatchObject({ locked: true, supportId: "support", quantity: 1 });
  const delivered = await db.order.findFirst({
    where: { status: "DELIVERED" },
    select: { id: true },
  });
  expect(
    (
      await post("admin/orders/" + delivered.id, admin, {
        ...edit,
        supportId: "support",
      })
    ).status,
  ).toBe(409);

  // Shipping configuration feeds TIM and keeps one active method.
  const options = await getJson("admin/shipping-options", admin);
  expect(options.STANDARD).toEqual({ days: 5, feeVnd: 30000, active: true });
  expect(
    (
      await post("admin/shipping-options/EXPRESS", manager, {
        days: 3,
        feeVnd: 70000,
        active: true,
      })
    ).status,
  ).toBe(403);
  expect(
    (
      await post("admin/shipping-options/EXPRESS", admin, {
        days: 3,
        feeVnd: 70000,
        active: true,
      })
    ).status,
  ).toBe(201);
  expect((await getJson("tim/shipments", customer)).options.EXPRESS).toEqual({
    days: 3,
    feeVnd: 70000,
    active: true,
  });
  for (const method of ["STANDARD", "PICKUP"])
    expect(
      (
        await post("admin/shipping-options/" + method, admin, {
          ...options[method],
          active: false,
        })
      ).status,
    ).toBe(201);
  expect(
    (
      await post("admin/shipping-options/EXPRESS", admin, {
        days: 3,
        feeVnd: 70000,
        active: false,
      })
    ).status,
  ).toBe(409);
  expect(
    (
      await post("tim/shipments/" + id + "/requests", customer, {
        method: "PICKUP",
      })
    ).status,
  ).toBe(409);
  expect(
    (await getJson("notifications", manager)).some((notice) =>
      notice.text.includes("phương thức giao nhận"),
    ),
  ).toBe(true);
  for (const [method, option] of Object.entries(options))
    expect(
      (await post("admin/shipping-options/" + method, admin, option)).status,
    ).toBe(201);
  expect(await getJson("admin/shipping-options", admin)).toEqual(options);
});

test("Admin oversees business modules read-only while Manager keeps approvals", async () => {
  const [admin, manager] = await Promise.all(
    ["admin", "manager"].map(tokenFor),
  );
  for (const path of [
    "res/tickets",
    "res/delay-alerts",
    "rel/orders",
    "rel/sellers",
    "tim/shipments",
    "sec/incidents",
    "sec/policies",
    "ta/catalog",
    "cs/feedback",
    "cs/summary",
    "kpi/report",
    "kpi/access-reviews",
  ])
    expect((await authenticated(path, admin)).status).toBe(200);
  const ticket = (await getJson("res/tickets", manager))[0];
  const writes = [
    ["res/orders/CC-1003/tickets", { subject: "Admin", text: "Admin" }],
    ["res/orders/CC-1003/notice", { text: "Admin" }],
    ["res/tickets/" + ticket.id + "/assignee", { assigneeId: "support" }],
    ["res/tickets/" + ticket.id + "/messages", { text: "Admin" }],
    [
      "res/tickets/" + ticket.id + "/options",
      { kind: "REFUND", costVnd: 1, description: "Admin" },
    ],
    ["res/options/any/review", { decision: "APPROVED" }],
    ["res/tickets/" + ticket.id + "/resolve", {}],
    ["rel/corrections/any/review", { decision: "APPROVED" }],
    ["rel/orders/CC-1003/verification-ticket", {}],
    ["tim/shipments/CC-1003/eta", { date: new Date().toISOString() }],
    ["tim/requests/any/review", { decision: "APPROVED" }],
    ["sec/incidents/any/update", { status: "INVESTIGATING", outcome: "x" }],
    ["ta/contents/any/review", { decision: "PUBLISHED", note: "x" }],
    ["cs/feedback/any/classify", { category: "RES", reply: "x" }],
  ];
  for (const [path, data] of writes)
    expect([path, (await post(path, admin, data)).status]).toEqual([path, 403]);
  // Manager still reaches the approval handlers (404 for unknown records, not 403).
  expect(
    (await post("res/options/any/review", manager, { decision: "APPROVED" }))
      .status,
  ).toBe(404);
  expect(
    (await post("tim/requests/any/review", manager, { decision: "APPROVED" }))
      .status,
  ).toBe(404);
});

test("TIM keeps the first ETA as the original commitment and tickets record their incident", async () => {
  const logistics = await tokenFor("logistics");
  const base = {
    customerId: "customer-demo",
    productId: "BAG",
    totalVnd: 1000,
    status: "CONFIRMED",
    logisticsId: "logistics",
  };
  await db.order.createMany({
    data: [
      { ...base, id: "COMMIT-NEW" },
      {
        ...base,
        id: "COMMIT-LEGACY",
        estimatedDeliveryAt: new Date("2031-06-01T10:00:00.000Z"),
      },
    ],
  });
  const eta = (id, date) =>
    post("tim/shipments/" + id + "/eta", logistics, { date });
  const first = "2031-06-10T10:00:00.000Z";
  const revised = "2031-06-12T10:00:00.000Z";
  const read = (id) =>
    db.order.findUniqueOrThrow({
      where: { id },
      select: { estimatedDeliveryAt: true, committedDeliveryAt: true },
    });
  expect((await eta("COMMIT-NEW", first)).status).toBe(201);
  expect(await read("COMMIT-NEW")).toEqual({
    estimatedDeliveryAt: new Date(first),
    committedDeliveryAt: new Date(first),
  });
  expect((await eta("COMMIT-NEW", revised)).status).toBe(201);
  expect(await read("COMMIT-NEW")).toEqual({
    estimatedDeliveryAt: new Date(revised),
    committedDeliveryAt: new Date(first),
  });
  // An order that had an ETA before commitments were recorded stays unknown.
  expect((await eta("COMMIT-LEGACY", revised)).status).toBe(201);
  expect((await read("COMMIT-LEGACY")).committedDeliveryAt).toBeNull();

  // Tickets opened or linked by the incident flows (fixtures inserted
  // directly by earlier tests are excluded by the order filter).
  const linked = (
    await db.orderReceipt.findMany({
      where: { ticketId: { not: null } },
      select: { orderId: true, ticketId: true },
    })
  )
    .filter((row) => !row.orderId.startsWith("KPI-"))
    .map((row) => row.ticketId);
  const tagged = await db.supportTicket.findMany({
    where: {
      OR: [
        {
          subject: {
            in: [
              "Hỗ trợ đơn có nguy cơ giao trễ",
              "Hỗ trợ sai lệch trước vận chuyển",
            ],
          },
        },
        { id: { in: linked }, subject: "Khách báo nhận sai hàng" },
      ],
    },
    select: { subject: true, incident: true },
  });
  expect(
    new Set(tagged.map((row) => row.subject + ":" + row.incident)),
  ).toEqual(
    new Set([
      "Hỗ trợ đơn có nguy cơ giao trễ:DELAY",
      "Hỗ trợ sai lệch trước vận chuyển:VERIFICATION",
      "Khách báo nhận sai hàng:RECEIPT",
    ]),
  );
  const alerted = await db.order.findMany({
    where: { delayAlertId: { not: null }, id: { in: ["CC-1001"] } },
    select: { delayAlertRaisedAt: true },
  });
  expect(alerted).toEqual([{ delayAlertRaisedAt: expect.any(Date) }]);
});
