// Captures every role's pages on desktop and mobile from a fresh demo database,
// for UI/UX review evidence. Usage: npm run ui:capture -- [output-directory]
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import mongoose from "mongoose";

const require = createRequire(import.meta.url);
const backend = fileURLToPath(new URL("../backend/", import.meta.url));
const frontend = fileURLToPath(new URL("../frontend/dist/", import.meta.url));
const output = resolve(process.argv[2] ?? ".playwright/ui-capture");
const uri = new URL(
  process.env.MONGO_TEST_URL ??
    "mongodb://127.0.0.1:27018/?replicaSet=crosscareLocal",
);
if (!["127.0.0.1", "localhost"].includes(uri.hostname))
  throw new Error("MONGO_TEST_URL must target local MongoDB");
uri.pathname = "/crosscare_capture_" + randomBytes(8).toString("hex");
const env = {
  ...process.env,
  DEMO_PASSWORD: randomBytes(24).toString("hex"),
  JWT_SECRET: randomBytes(32).toString("hex"),
  MONGO_URL: uri.toString(),
};

const pages = {
  admin: ["", "orders", "admin/users", "admin/data", "kpi", "res", "cs"],
  manager: ["", "orders", "kpi", "res", "rel", "sec", "tim", "ta", "cs"],
  support: ["", "res", "rel", "tim", "cs"],
  logistics: ["", "tim"],
  customer: ["", "orders", "res", "rel", "sec", "tim", "ta", "cs"],
};
const viewports = {
  desktop: { width: 1366, height: 860 },
  mobile: { width: 390, height: 844 },
};

async function port() {
  const probe = createServer();
  await new Promise((done) => probe.listen(0, "127.0.0.1", done));
  const { port } = probe.address();
  await new Promise((done) => probe.close(done));
  return port;
}

const tsx = require.resolve("tsx/cli");
for (const seed of ["seed/seed.ts", "seed/demo.ts"])
  execFileSync(process.execPath, [tsx, seed], {
    cwd: backend,
    env: { ...env, NODE_ENV: "test" },
    stdio: "inherit",
  });
const base = "http://127.0.0.1:" + (await port());
const app = spawn(process.execPath, ["dist/src/main.js"], {
  cwd: backend,
  env: {
    ...env,
    HOST: "127.0.0.1",
    PORT: base.split(":").at(-1),
    FRONTEND_ORIGIN: base,
    FRONTEND_DIST: frontend,
    SERVE_FRONTEND: "true",
    NODE_ENV: "production",
  },
  stdio: "ignore",
});
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
try {
  for (let i = 0; i < 80; i++) {
    const ok = await fetch(base + "/api/health")
      .then((r) => r.ok)
      .catch(() => false);
    if (ok) break;
    await new Promise((done) => setTimeout(done, 150));
  }
  mkdirSync(output, { recursive: true });
  for (const [role, paths] of Object.entries(pages))
    for (const [size, viewport] of Object.entries(viewports)) {
      const page = await browser.newPage({ viewport, locale: "vi-VN" });
      const portal = role === "customer" ? "/customer" : "/business";
      await page.goto(base + portal);
      await page.getByLabel("Email").fill(role + "@crosscare.test");
      await page.getByLabel("Mật khẩu").fill(env.DEMO_PASSWORD);
      await page
        .getByRole("button", { name: "Đăng nhập", exact: true })
        .click();
      await page.waitForURL(base + portal);
      for (const path of paths) {
        await page.goto(base + portal + (path ? "/" + path : ""));
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(300);
        const name = [size, role, path.replaceAll("/", "-") || "overview"];
        await page.screenshot({
          path: resolve(output, name.join("-") + ".png"),
          fullPage: true,
        });
      }
      await page.close();
    }
  console.log("UI captured to " + output);
} finally {
  await browser.close();
  app.kill();
  const connection = await mongoose.createConnection(env.MONGO_URL).asPromise();
  await connection.dropDatabase();
  await connection.close();
}
