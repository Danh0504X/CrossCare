import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import mongoose from "mongoose";

const require = createRequire(import.meta.url);
const backend = fileURLToPath(new URL("../backend/", import.meta.url));
const frontend = fileURLToPath(new URL("../frontend/dist/", import.meta.url));
const uri = new URL(
  process.env.MONGO_TEST_URL ??
    "mongodb://127.0.0.1:27018/?replicaSet=crosscareLocal",
);
if (
  uri.protocol !== "mongodb:" ||
  !["127.0.0.1", "localhost"].includes(uri.hostname)
)
  throw new Error("MONGO_TEST_URL must target local MongoDB");
uri.pathname = "/crosscare_release_" + randomBytes(12).toString("hex");
const source = uri.toString();
const credentials = {
  DEMO_PASSWORD: randomBytes(24).toString("hex"),
  JWT_SECRET: randomBytes(32).toString("hex"),
};

async function availablePort() {
  const probe = createServer();
  await new Promise((resolve, reject) => {
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", resolve);
  });
  const { port } = probe.address();
  await new Promise((resolve, reject) =>
    probe.close((error) => (error ? reject(error) : resolve())),
  );
  return port;
}

function prepareDatabase() {
  const config = {
    cwd: backend,
    env: {
      ...process.env,
      ...credentials,
      MONGO_URL: source,
      NODE_ENV: "test",
    },
    stdio: "inherit",
  };
  const tsx = require.resolve("tsx/cli");
  execFileSync(process.execPath, [tsx, "seed/seed.ts"], config);
  execFileSync(process.execPath, [tsx, "seed/demo.ts"], config);
  execFileSync(process.execPath, [tsx, "seed/demo.ts"], config);
}

async function startApp(database) {
  const port = await availablePort();
  const base = "http://127.0.0.1:" + port;
  const child = spawn(process.execPath, ["dist/src/main.js"], {
    cwd: backend,
    env: {
      ...process.env,
      ...credentials,
      HOST: "127.0.0.1",
      PORT: String(port),
      FRONTEND_ORIGIN: base,
      MONGO_URL: database,
      FRONTEND_DIST: frontend,
      SERVE_FRONTEND: "true",
      NODE_ENV: "production",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  let stopped = false;
  const closed = new Promise((resolve) => child.once("close", resolve));
  child.once("error", (error) => {
    output += error.message;
    stopped = true;
  });
  child.once("exit", () => {
    stopped = true;
  });
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", (chunk) => {
      output = (output + chunk.toString()).slice(-12000);
    });
  }

  async function stop() {
    if (!stopped) child.kill();
    await closed;
  }

  for (let attempt = 0; attempt < 60 && !stopped; attempt++) {
    if (
      await fetch(base + "/api/health", { signal: AbortSignal.timeout(500) })
        .then((response) => response.ok)
        .catch(() => false)
    ) {
      return { base, stop };
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  await stop();
  throw new Error("Production app did not start.\n" + output);
}

async function verifyBrowser(base) {
  const channel =
    process.env.CROSSCARE_BROWSER_CHANNEL ??
    (process.platform === "win32" ? "msedge" : undefined);
  const browser = await chromium.launch({ channel: channel || undefined });
  try {
    async function login(name, path, viewport) {
      const page = await browser.newPage({ viewport });
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200);
      await page.getByLabel("Email").fill(name + "@crosscare.test");
      await page.getByLabel("Mật khẩu").fill(credentials.DEMO_PASSWORD);
      await page
        .getByRole("button", { name: "Đăng nhập", exact: true })
        .click();
      await page.waitForURL(base + path);
      return page;
    }
    const manager = await login("manager", "/business", {
      width: 1280,
      height: 800,
    });
    await manager.getByRole("link", { name: "Báo cáo KPI" }).click();
    const report = manager.getByRole("table", { name: "Kết quả KPI" });
    await report.waitFor();
    assert.equal(await report.getByRole("rowheader").count(), 18);
    assert.equal(
      await report.getByText("Chưa đủ dữ liệu", { exact: true }).count(),
      0,
    );
    await manager.reload();
    await report.waitFor();
    for (const link of [
      "Hỗ trợ khách hàng",
      "Độ tin cậy đơn hàng",
      "An toàn và riêng tư",
      "Vận chuyển",
      "Thông tin sản phẩm",
      "Đánh giá dịch vụ",
    ]) {
      await manager
        .getByRole("navigation")
        .getByRole("link", { name: new RegExp(link) })
        .click();
      await manager
        .getByRole("heading", { name: new RegExp(link) })
        .first()
        .waitFor();
    }

    const customer = await login("customer", "/customer", {
      width: 390,
      height: 844,
    });
    await customer
      .getByRole("rowheader", { name: "DEMO-701", exact: true })
      .waitFor();
    assert.equal(
      await customer.getByRole("rowheader", { name: /^DEMO-70/ }).count(),
      2,
    );
    await customer
      .getByRole("navigation")
      .getByRole("link", { name: "Thông tin sản phẩm" })
      .click();
    const image = customer.getByRole("img", { name: "Túi đeo mẫu" });
    await image.waitFor();
    assert.equal(
      await image.evaluate(async (element) => {
        await element.decode();
        return element.naturalWidth;
      }),
      640,
    );
    assert.equal(
      await customer.evaluate(
        () =>
          globalThis.document.documentElement.scrollWidth <=
          globalThis.innerWidth,
      ),
      true,
    );
    await customer.goto(base + "/business/kpi");
    await customer.waitForURL(base + "/customer");
    const managerHeaders = {
      Authorization: "Bearer " + (await token(base)),
      "Content-Type": "application/json",
    };
    const mismatch = await fetch(base + "/api/rel/orders/CC-1003/verify", {
      method: "POST",
      headers: managerHeaders,
      body: JSON.stringify({
        sku: "BOTTLE",
        variant: "",
        quantity: 2,
        recipientRef: "REF-CC-1003",
      }),
    });
    assert.equal(mismatch.status, 201);
    assert.equal((await mismatch.json()).matches, false);
    await manager.reload();
    await manager.getByRole("button", { name: /Thông báo \(\d+\)/ }).click();
    await manager.getByRole("link", { name: "Mở kiểm chứng đơn" }).click();
    await manager.waitForURL(base + "/business/rel?order=CC-1003");
    await manager
      .getByRole("heading", { name: "Cảnh báo sai lệch trước vận chuyển" })
      .waitFor();
    const delayed = await fetch(base + "/api/tim/shipments/CC-1001/eta", {
      method: "POST",
      headers: managerHeaders,
      body: JSON.stringify({
        date: new Date(Date.now() - 60_000).toISOString(),
      }),
    });
    assert.equal(delayed.status, 201);
    await manager.reload();
    await manager.getByRole("button", { name: /Thông báo \(\d+\)/ }).click();
    await manager.getByRole("link", { name: "Xem cảnh báo hỗ trợ" }).click();
    await manager.getByText("Cảnh báo từ thông báo").waitFor();
    await manager
      .getByRole("button", { name: "Tạo hồ sơ từ cảnh báo" })
      .click();
    await manager.getByText("Đã tạo hồ sơ hỗ trợ", { exact: true }).waitFor();
    const delivered = await fetch(base + "/api/tim/shipments/CC-1001/events", {
      method: "POST",
      headers: managerHeaders,
      body: JSON.stringify({ status: "DELIVERED", detail: "Release test" }),
    });
    assert.equal(delivered.status, 201);
    await customer.reload();
    await customer.getByRole("button", { name: /Thông báo \(\d+\)/ }).click();
    await customer.getByRole("link", { name: "Đánh giá đơn hàng" }).click();
    await customer.waitForURL(base + "/customer/cs?order=CC-1001");
    const purchase = customer.locator("form").filter({
      has: customer.getByRole("button", { name: "Gửi đánh giá sau mua" }),
    });
    assert.equal(
      await purchase.getByLabel("Đơn đã giao").inputValue(),
      "CC-1001",
    );
    await purchase.getByLabel(/Mức độ hài lòng/).selectOption("5");
    const submission = customer.waitForResponse(
      (response) =>
        response.url().endsWith("/api/cs/surveys") &&
        response.request().method() === "POST",
    );
    await purchase
      .getByRole("button", { name: "Gửi đánh giá sau mua" })
      .click();
    assert.equal((await submission).status(), 201);
    await customer.goto(base + "/customer/rel?order=CC-1001");
    await customer.locator('select[name="result"]').selectOption("WRONG");
    await customer
      .getByLabel("Ghi chú")
      .fill("Sản phẩm nhận được khác với đơn.");
    await customer
      .getByRole("button", { name: "Gửi kết quả nhận hàng" })
      .click();
    await customer.getByText(/Chờ xác minh/).waitFor();
    await customer.getByRole("link", { name: "Mở hồ sơ hỗ trợ" }).click();
    await customer
      .getByText("Sản phẩm nhận được khác với đơn.", { exact: true })
      .waitFor();
    const staff = await login("support", "/business", {
      width: 1280,
      height: 800,
    });
    await staff.getByRole("button", { name: /Thông báo \(\d+\)/ }).click();
    await staff.getByRole("link", { name: "Mở hồ sơ hỗ trợ" }).click();
    await staff
      .getByText("Sản phẩm nhận được khác với đơn.", { exact: true })
      .waitFor();
    const uploadEvidence = async (page, mimeType, note) => {
      const encoded = await page.evaluate((mime) => {
        const canvas = globalThis.document.createElement("canvas");
        const context = canvas.getContext("2d");
        context.fillStyle = "#2b7770";
        context.fillRect(0, 0, canvas.width, canvas.height);
        return canvas.toDataURL(mime).split(",")[1];
      }, mimeType);
      await page.locator('input[type="file"][name="image"]').setInputFiles({
        name: mimeType === "image/png" ? "evidence.png" : "evidence.jpg",
        mimeType,
        buffer: Buffer.from(encoded, "base64"),
      });
      await page.getByLabel("Ghi chú ảnh").fill(note);
      await page.getByRole("button", { name: "Gửi ảnh bằng chứng" }).click();
      const image = page
        .locator("li")
        .filter({ hasText: note })
        .getByRole("img", { name: "Ảnh bằng chứng" });
      await image.waitFor();
      assert.equal(
        await image.evaluate(async (value) => {
          await value.decode();
          return value.naturalWidth;
        }),
        300,
      );
    };
    await uploadEvidence(customer, "image/png", "Ảnh kiện hàng của khách");
    await staff.reload();
    await staff.getByText("Ảnh kiện hàng của khách", { exact: true }).waitFor();
    await uploadEvidence(staff, "image/jpeg", "Ảnh đối chiếu của nhân viên");
    await customer.reload();
    await customer
      .locator("li")
      .filter({ hasText: "Ảnh đối chiếu của nhân viên" })
      .getByRole("img", { name: "Ảnh bằng chứng" })
      .waitFor();
    await staff.locator('select[name="decision"]').selectOption("VERIFIED");
    await staff
      .getByLabel("Ghi chú xác minh nội bộ")
      .fill("Đã đối chiếu sản phẩm với danh sách đơn.");
    await staff.getByRole("button", { name: "Lưu kết luận xác minh" }).click();
    await staff.getByText(/Đã xác minh sai sót/).waitFor();
    await customer.goto(base + "/customer/rel?order=CC-1001");
    await customer.getByText(/Đã xác minh sai sót/).waitFor();

    const ticketId = new URL(staff.url()).searchParams.get("ticket");
    assert.ok(ticketId);
    const customerHeaders = {
      Authorization: "Bearer " + (await token(base, "customer")),
      "Content-Type": "application/json",
    };
    const post = async (path, headers, data = {}) => {
      const response = await fetch(base + "/api/res/" + path, {
        method: "POST",
        headers,
        body: JSON.stringify(data),
      });
      assert.equal(response.status, 201);
      return response;
    };
    const proposal = await post(`tickets/${ticketId}/options`, managerHeaders, {
      kind: "RESHIP",
      costVnd: 23000,
      description: "Gửi lại sản phẩm đúng",
    });
    const option = (await proposal.json()).id;
    await post(`options/${option}/review`, managerHeaders, {
      decision: "APPROVED",
    });
    await post(`options/${option}/choose`, customerHeaders, {
      decision: "ACCEPTED",
    });
    await post(`tickets/${ticketId}/resolve`, managerHeaders);
    await customer.reload();
    await customer.getByRole("button", { name: /Thông báo \(\d+\)/ }).click();
    await customer.getByRole("link", { name: "Đánh giá sau hỗ trợ" }).click();
    await customer.waitForURL(base + "/customer/cs?ticket=" + ticketId);
    const supportSurvey = customer.locator("form").filter({
      has: customer.getByRole("button", { name: "Gửi đánh giá sau hỗ trợ" }),
    });
    assert.equal(
      await supportSurvey.locator('select[name="context"]').inputValue(),
      ticketId,
    );
    await supportSurvey
      .locator('select[name="satisfaction"]')
      .selectOption("5");
    await supportSurvey.locator('select[name="effort"]').selectOption("2");
    const supportSubmission = customer.waitForResponse(
      (response) =>
        response.url().endsWith("/api/cs/surveys") &&
        response.request().method() === "POST",
    );
    await supportSurvey
      .getByRole("button", { name: "Gửi đánh giá sau hỗ trợ" })
      .click();
    assert.equal((await supportSubmission).status(), 201);
    await staff.reload();
    await staff.getByRole("button", { name: /Thông báo \(\d+\)/ }).click();
    await staff.getByRole("link", { name: "Mở phản hồi cần xem xét" }).click();
    await staff
      .getByRole("heading", { name: "Khảo sát sau hỗ trợ cần xem xét" })
      .waitFor();
    await staff.locator('select[name="category"]').selectOption("RES");
    await staff
      .getByLabel("Phản hồi cho khách hàng")
      .fill("Đã ghi nhận bước hỗ trợ còn khó.");
    await staff
      .getByRole("button", { name: "Lưu phân loại và phản hồi" })
      .click();
    await staff.getByLabel("Tên nhiệm vụ").fill("Rút gọn hướng dẫn hỗ trợ");
    await staff.getByRole("button", { name: "Tạo nhiệm vụ cải thiện" }).click();
    await staff.getByLabel("Kết quả xử lý").fill("Đã cập nhật hướng dẫn.");
    await staff.getByRole("button", { name: "Hoàn tất nhiệm vụ" }).click();
    await staff.getByText("Đã hoàn tất", { exact: true }).waitFor();
    const securityIncident = await fetch(base + "/api/sec/incidents", {
      method: "POST",
      headers: customerHeaders,
      body: JSON.stringify({
        subject: "Kiểm tra thông báo an toàn",
        description: "Báo cáo kiểm thử release.",
      }),
    });
    assert.equal(securityIncident.status, 201);
    const incident = (await securityIncident.json()).id;
    await manager.reload();
    await manager.getByRole("button", { name: /Thông báo \(\d+\)/ }).click();
    await manager.getByRole("link", { name: "Mở báo cáo sự cố" }).click();
    await manager.waitForURL(base + "/business/sec?incident=" + incident);
    await manager
      .getByRole("heading", { name: "Kiểm tra thông báo an toàn" })
      .waitFor();
    await manager.getByRole("button", { name: /Thông báo \(\d+\)/ }).click();
    await manager
      .getByRole("button", { name: "Đánh dấu tất cả đã đọc" })
      .click();
    await manager
      .getByRole("button", { name: "Đánh dấu tất cả đã đọc" })
      .waitFor({ state: "hidden" });
    await manager.getByRole("button", { name: "Đóng", exact: true }).click();
    await manager
      .getByRole("button", { name: "Thông báo", exact: true })
      .waitFor();
    assert.equal(
      await manager.getByRole("link", { name: "Quản lý tài khoản" }).count(),
      0,
    );
    await manager.goto(base + "/business/admin/users");
    await manager.waitForURL(base + "/business");
    assert.equal(
      await manager.getByRole("link", { name: "Dữ liệu nền" }).count(),
      0,
    );
    await manager.goto(base + "/business/admin/data");
    await manager.waitForURL(base + "/business");
    const admin = await login("admin", "/business", {
      width: 1280,
      height: 800,
    });
    await admin.getByRole("link", { name: "Quản lý tài khoản" }).click();
    const createAccount = admin
      .locator("form")
      .filter({ has: admin.getByRole("button", { name: "Tạo tài khoản" }) });
    await createAccount
      .locator('input[name="name"]')
      .fill("Tài khoản kiểm thử phát hành");
    await createAccount
      .locator('input[name="email"]')
      .fill("release-account@crosscare.test");
    await createAccount
      .locator('input[name="password"]')
      .fill(credentials.DEMO_PASSWORD);
    await createAccount.getByRole("button", { name: "Tạo tài khoản" }).click();
    await admin.getByLabel("Tìm theo tên hoặc email").fill("release-account");
    await admin
      .getByText(/Tài khoản kiểm thử phát hành.*release-account/)
      .click();
    const editAccount = admin
      .locator("form")
      .filter({ has: admin.getByRole("button", { name: "Lưu tài khoản" }) });
    await editAccount.locator('select[name="status"]').selectOption("disabled");
    await editAccount.getByRole("button", { name: "Lưu tài khoản" }).click();
    await admin.getByText(/release-account.*Đã vô hiệu hóa/).waitFor();
    await admin.getByRole("link", { name: "Dữ liệu nền" }).click();
    const createOrder = admin
      .locator("form")
      .filter({ has: admin.getByRole("button", { name: "Tạo đơn hàng" }) });
    await createOrder
      .locator('select[name="customerId"]')
      .selectOption("customer-demo");
    await createOrder.locator('select[name="productId"]').selectOption("BAG");
    await createOrder
      .locator('input[name="variant"]')
      .fill("Kiểm thử phát hành");
    await createOrder.locator('input[name="recipientRef"]').fill("RCV-RELEASE");
    await createOrder.locator('input[name="route"]').fill("CN-HCM");
    await createOrder.locator('input[name="totalVnd"]').fill("199000");
    await createOrder
      .locator('select[name="deliveryMethod"]')
      .selectOption("STANDARD");
    await createOrder.getByRole("button", { name: "Tạo đơn hàng" }).click();
    await createOrder.getByRole("status").waitFor();
    await admin.getByRole("button", { name: "Phương thức giao nhận" }).click();
    await admin.getByLabel("Số ngày giao").first().waitFor();
    await admin.getByRole("link", { name: /Hỗ trợ khách hàng/ }).click();
    await admin.getByText(/Quản trị viên xem module để giám sát/).waitFor();
    await admin
      .getByText(/Phụ trách/)
      .first()
      .waitFor();
    for (const name of ["Phân công", "Duyệt phương án", "Tạo yêu cầu"])
      assert.equal(await admin.getByRole("button", { name }).count(), 0);
  } finally {
    await browser.close();
  }
}

async function token(base, account = "manager") {
  const result = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: account + "@crosscare.test",
      password: credentials.DEMO_PASSWORD,
    }),
  });
  assert.equal(result.status, 200);
  return (await result.json()).accessToken;
}

async function run() {
  prepareDatabase();
  const started = await startApp(source);
  let report;
  try {
    const unknown = await fetch(started.base + "/api/nonexistent", {
      headers: { Accept: "text/html" },
    });
    assert.equal(unknown.status, 404);
    assert.match(unknown.headers.get("content-type"), /json/);
    assert.equal((await fetch(started.base + "/docs")).status, 404);
    assert.equal(
      (await fetch(started.base + "/assets/missing.js")).status,
      404,
    );
    await verifyBrowser(started.base);
    const headers = {
      Authorization: "Bearer " + (await token(started.base)),
      "Content-Type": "application/json",
    };
    const target = (headers) =>
      fetch(started.base + "/api/kpi/targets/KPI_RES01", {
        method: "POST",
        headers,
        body: JSON.stringify({ value: 0.7 }),
      });
    assert.equal((await target(headers)).status, 403);
    const update = await target({
      ...headers,
      Authorization: "Bearer " + (await token(started.base, "admin")),
    });
    assert.equal(update.status, 201);
    const result = await fetch(started.base + "/api/kpi/report", { headers });
    assert.equal(result.status, 200);
    report = await result.json();
    assert.equal(
      report.metrics.find((metric) => metric.id === "KPI_RES01").target,
      0.7,
    );
    assert.equal(
      report.metrics.filter((metric) => metric.value !== null).length,
      18,
    );
  } finally {
    await started.stop();
  }
  const recovered = await startApp(source);
  try {
    const accounts = await fetch(recovered.base + "/api/admin/users", {
      headers: {
        Authorization: "Bearer " + (await token(recovered.base, "admin")),
      },
    });
    assert.equal(accounts.status, 200);
    assert.equal(
      (await accounts.json()).find(
        (row) => row.email === "release-account@crosscare.test",
      ).isActive,
      false,
    );
    const adminOrders = await fetch(recovered.base + "/api/admin/orders", {
      headers: {
        Authorization: "Bearer " + (await token(recovered.base, "admin")),
      },
    });
    assert.equal(adminOrders.status, 200);
    assert.equal(
      (await adminOrders.json()).filter(
        (row) =>
          row.variant === "Kiểm thử phát hành" &&
          row.route === "CN-HCM" &&
          row.committedDeliveryAt === row.estimatedDeliveryAt &&
          row.status === "CONFIRMED" &&
          !row.locked,
      ).length,
      1,
    );
    const headers = {
      Authorization: "Bearer " + (await token(recovered.base)),
    };
    const response = await fetch(recovered.base + "/api/kpi/report", {
      headers,
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), report);
    const tickets = await fetch(recovered.base + "/api/res/tickets", {
      headers,
    });
    assert.equal(tickets.status, 200);
    const recoveredTickets = await tickets.json();
    assert.equal(
      recoveredTickets.filter(
        (ticket) =>
          ticket.orderId === "CC-1001" &&
          ticket.subject === "Hỗ trợ đơn có nguy cơ giao trễ",
      ).length,
      1,
    );
    const rel = await fetch(recovered.base + "/api/rel/orders", { headers });
    assert.equal(rel.status, 200);
    const rows = await rel.json();
    const receipt = rows.find((row) => row.id === "CC-1001").receipt;
    assert.equal(receipt.reviewStatus, "VERIFIED");
    assert.ok(receipt.reviewedAt);
    const feedback = await fetch(recovered.base + "/api/cs/feedback", {
      headers,
    });
    assert.equal(feedback.status, 200);
    assert.ok(
      (await feedback.json()).some(
        (row) =>
          row.orderId === "CC-1001" &&
          row.needsReview &&
          row.outcome === "Đã cập nhật hướng dẫn.",
      ),
    );
    const customerHeaders = {
      Authorization: "Bearer " + (await token(recovered.base, "customer")),
    };
    const ticketImages = recoveredTickets
      .find((ticket) => ticket.id === receipt.ticketId)
      .messages.filter((message) => message.imageMime);
    assert.deepEqual(ticketImages.map(({ imageMime }) => imageMime).sort(), [
      "image/jpeg",
      "image/png",
    ]);
    for (const message of ticketImages) {
      const image = await fetch(
        recovered.base +
          `/api/res/tickets/${receipt.ticketId}/messages/${message.id}/image`,
        { headers: customerHeaders },
      );
      assert.equal(image.status, 200);
      assert.equal(image.headers.get("content-type"), message.imageMime);
      assert.ok((await image.arrayBuffer()).byteLength > 0);
    }
    for (const [path, matches] of [
      [
        "notifications",
        (data) =>
          data.filter(
            (notice) =>
              notice.ticketId === receipt.ticketId &&
              notice.surveyKind === "SUPPORT",
          ).length,
      ],
      [
        "cs/surveys",
        (data) =>
          data.responses.filter(
            (survey) =>
              survey.ticketId === receipt.ticketId && survey.kind === "SUPPORT",
          ).length,
      ],
    ]) {
      const persisted = await fetch(recovered.base + "/api/" + path, {
        headers: customerHeaders,
      });
      assert.equal(persisted.status, 200);
      assert.equal(matches(await persisted.json()), 1);
    }
    assert.equal(
      recoveredTickets.find((ticket) => ticket.id === receipt.ticketId).subject,
      "Khách báo nhận sai hàng",
    );
    assert.equal(
      rows.find((row) => row.id === "CC-1003").verification.history[0].matches,
      false,
    );
  } finally {
    await recovered.stop();
  }
  console.log(
    "Release verified: production assets, portal access, six modules, 18 KPIs and MongoDB persistence across restart.",
  );
}

try {
  await run();
  const connection = await mongoose.createConnection(source).asPromise();
  try {
    await connection.dropDatabase();
  } finally {
    await connection.close();
  }
} catch (error) {
  console.error(error);
  console.error("Release verification database:", uri.pathname.slice(1));
  process.exitCode = 1;
}
