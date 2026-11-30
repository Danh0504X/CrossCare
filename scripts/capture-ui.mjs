// Captures every role's pages on desktop and mobile from a fresh demo database,
// for UI/UX review evidence. Usage: npm run ui:capture -- [output-directory]
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import mongoose from "mongoose";

const require = createRequire(import.meta.url);
const { demoPasswords } = require("tsx/cjs/api").require(
  "../backend/seed/demo-credentials.ts",
  import.meta.url,
);
const backend = fileURLToPath(new URL("../backend/", import.meta.url));
const frontend =
  process.env.UI_CAPTURE_DIST ??
  fileURLToPath(new URL("../frontend/dist/", import.meta.url));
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
const baseline = process.argv.includes("--baseline");
const manifest = [];
const viewports = {
  desktop: { width: 1440, height: 860 },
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
      await page.getByLabel("Email").waitFor();
      const capture = async (name, state) => {
        const file = [size, role, name].join("-") + ".png";
        await page.screenshot({ path: resolve(output, file), fullPage: true });
        manifest.push({
          file,
          role,
          route: new URL(page.url()).pathname,
          viewport,
          state,
        });
      };
      await capture("login", "Đăng nhập");
      await page.getByLabel("Email").fill(role + "@crosscare.test");
      await page.getByLabel("Mật khẩu").fill(demoPasswords[role]);
      await page
        .getByRole("button", { name: "Đăng nhập", exact: true })
        .click();
      await page.waitForURL(base + portal);
      for (const path of baseline ? paths : [...paths, "notifications"]) {
        await page.goto(base + portal + (path ? "/" + path : ""));
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(300);
        await capture(path.replaceAll("/", "-") || "overview", "Đã tải");
        for (const width of size === "desktop" ? [1440, 1280, 768] : [390]) {
          await page.setViewportSize({ ...viewport, width });
          await page.evaluate(
            () =>
              new Promise((done) =>
                globalThis.requestAnimationFrame(() =>
                  globalThis.requestAnimationFrame(done),
                ),
              ),
          );
          if (
            !baseline &&
            (await page.evaluate(() => {
              const doc = globalThis.document;
              const nav = doc.querySelector(".portal-nav");
              return (
                doc.documentElement.scrollWidth > globalThis.innerWidth ||
                (nav && nav.scrollWidth > nav.clientWidth + 1)
              );
            }))
          ) {
            const bounds = await page.evaluate(() =>
              [...globalThis.document.querySelectorAll("*")]
                .filter(
                  (element) =>
                    !element.closest(".table-scroll") &&
                    element.getBoundingClientRect().right >
                      globalThis.innerWidth + 1,
                )
                .slice(0, 8)
                .map(
                  (element) =>
                    element.tagName + "." + element.getAttribute("class"),
                ),
            );
            throw new Error(
              "Tràn ngang: " +
                role +
                " " +
                page.url() +
                " " +
                width +
                " " +
                bounds.join(", "),
            );
          }
        }
        await page.setViewportSize(viewport);
      }
      await page.goto(base + portal);
      await page.waitForLoadState("networkidle");
      if (baseline)
        await page.getByRole("button", { name: /^Thông báo/ }).click();
      else await page.locator(".notice-dropdown > summary").click();
      await capture("notice-popup", "Thông báo gần đây đang mở");
      await page.close();
    }
  writeFileSync(
    resolve(output, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  console.log("UI captured to " + output);
} finally {
  await browser.close();
  app.kill();
  const connection = await mongoose.createConnection(env.MONGO_URL).asPromise();
  await connection.dropDatabase();
  await connection.close();
}
