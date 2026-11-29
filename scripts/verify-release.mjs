import assert from "node:assert/strict";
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
  } finally {
    await browser.close();
  }
}

async function token(base) {
  const result = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "manager@crosscare.test",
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
    const update = await fetch(started.base + "/api/kpi/targets/KPI_RES01", {
      method: "POST",
      headers,
      body: JSON.stringify({ value: 0.7 }),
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
    assert.equal(
      (await tickets.json()).filter(
        (ticket) =>
          ticket.orderId === "CC-1001" &&
          ticket.subject === "Hỗ trợ đơn có nguy cơ giao trễ",
      ).length,
      1,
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
