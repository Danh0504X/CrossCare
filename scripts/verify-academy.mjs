/* global document, innerWidth */
import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { pathToFileURL } from "node:url";
import { createServer } from "node:http";
import { chromium } from "playwright";
const data = JSON.parse(
  await readFile("frontend/src/academy/data/bank.json", "utf8"),
);
const html = await readFile("Newdemo/CrossCare_Academy_2.0.html", "utf8");
assert.deepEqual(
  data,
  JSON.parse(
    html.match(/<script[^>]+id=["']bank["'][^>]*>([\s\S]*?)<\/script>/)[1],
  ),
);
const { questions, meta } = data;
assert.equal(new Set(questions.map((q) => q.id)).size, 150);
const codes = ["RES", "REL", "SEC", "TIM", "TA"];
for (const c of codes)
  for (const d of ["E", "M", "H"])
    assert.equal(
      questions.filter((q) => q.attribute === c && q.difficulty === d).length,
      10,
    );
for (const q of questions) {
  assert.equal(q.options.length, 4);
  assert.equal(q.options.filter((o) => o.best).length, 1);
  for (const o of q.options) {
    const raw = Object.values(o.criteria).reduce((a, b) => a + b, 0) * 10;
    assert.equal(o.professional_score, Math.min(raw, o.critical ? 40 : 100));
    for (const [p, v] of Object.entries(meta.profiles)) {
      const score = Math.round(
        meta.experience_axes.reduce(
          (sum, a, i) => sum + o.experience_criteria[a.id] * v.weights[i],
          0,
        ) / 4,
      );
      assert.equal(score, o.customer_outcomes[p].score);
      assert.equal(score >= v.threshold, o.customer_outcomes[p].satisfied);
    }
  }
}
console.log(
  "Dataset and dual scoring passed: 150 cases, 600 options, 1800 customer outcomes",
);
const server = createServer(async (req, res) => {
  try {
    const path = req.url === "/" ? "/index.html" : req.url;
    if (!/^\/(index\.html|assets\/[\w.-]+)$/.test(path)) {
      res.writeHead(404).end();
      return;
    }
    const body = await readFile(resolve("frontend/dist", "." + path));
    res.setHeader(
      "Content-Type",
      { ".js": "text/javascript", ".css": "text/css", ".html": "text/html" }[
        extname(path)
      ],
    );
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + server.address().port;
const out = resolve("docs/frontend-redesign/screenshots");
await mkdir(out, { recursive: true });
let browser;
try {
  browser = await chromium.launch({
    channel: process.platform === "win32" ? "msedge" : undefined,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto(
    pathToFileURL(resolve("Newdemo/CrossCare_Academy_2.0.html")).href,
  );
  assert.ok(await page.locator("button").count());
  await page.goto(base);
  async function shot(name) {
    await page.screenshot({ path: out + "/" + name + ".png" });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow",
    );
  }
  await page
    .getByRole("heading", { name: "Trung tâm thực hành nghiệp vụ CBEC" })
    .waitFor();
  await shot("dashboard");
  await page.goto(base + "/#/labs/RES");
  await page.getByLabel("Độ khó").selectOption("H");
  assert.equal(await page.locator(".labrow").count(), 10);
  await page.getByRole("button", { name: /Luyện ngẫu nhiên/ }).click();
  assert.ok(page.url().includes("series="));
  for (const c of codes) {
    await page.goto(base + "/#/arena/" + c + "-E01");
    const desk = page.locator(".desk");
    await desk.scrollIntoViewIfNeeded();
    if (c === "TIM") {
      await desk.locator("select").selectOption("A");
      assert.match(await desk.locator("output").innerText(), /14 ngày/);
    } else if (c === "TA") {
      await desk.getByRole("button", { name: "Ảnh B" }).click();
      assert.match(await desk.locator("output").innerText(), /khóa vàng/);
    } else if (c === "REL") {
      await desk.locator("select").selectOption({ index: 1 });
      assert.match(await desk.locator("output").innerText(), /SH01/);
    } else {
      await desk.locator("input[type=checkbox]").first().check();
    }
    await shot(c);
    await page.locator("input[type=radio]").first().check();
    await page.getByRole("button", { name: "Xác nhận quyết định" }).click();
    await page.locator("#debrief").waitFor();
    if (c === "TA") {
      await page.locator("#debrief").scrollIntoViewIfNeeded();
      await shot("debrief");
    }
  }
  await page.goto(base + "/#/report");
  await page.reload();
  await page.getByText("Lịch sử quyết định").waitFor();
  assert.equal(await page.locator("details").count(), 5);
  await shot("report");
  await page.goto(base + "/#/research");
  await page.getByText("Phương pháp chấm điểm").waitFor();
  await page.goto(base + "/#/challenge");
  await page.getByText("Bắt đầu thử thách").click();
  for (const c of codes) {
    assert.ok(page.url().includes(c + "-M01"));
    await page.locator("input[type=radio]").first().check();
    await page.getByRole("button", { name: "Xác nhận quyết định" }).click();
    await page.locator("#debrief .actions a").click();
  }
  assert.equal(await page.locator("details").count(), 10);
  await page.goto(base + "/#/missions");
  assert.equal(await page.locator(".mission-row").count(), 50);
  await page.locator(".mission-row").first().click();
  for (const [i, ids] of [
    [0, [0, 1, 4]],
    [1, [0]],
    [2, [0]],
  ]) {
    for (const id of ids) await page.locator(".choice input").nth(id).check();
    await page.getByRole("button", { name: "Xác nhận lựa chọn" }).click();
    await page.locator("#mission-feedback").waitFor();
    if (i === 0)
      assert.match(
        await page.locator("#mission-feedback h2").innerText(),
        /100\/100/,
      );
    await page
      .getByRole("button", { name: i === 2 ? "Hoàn thành hồ sơ" : "Tiếp tục" })
      .click();
  }
  await page.getByRole("heading", { name: "Đã hoàn thành hồ sơ" }).waitFor();
  await shot("missions");
  for (const w of [1024, 390]) {
    await page.setViewportSize({ width: w, height: 850 });
    await page.goto(base);
    await shot("dashboard-" + w);
    await page.goto(base + "/#/arena/TA-E01");
    await shot("arena-" + w);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Browser routes, tools, five submissions, persistence, challenge and viewport checks passed",
  );
} finally {
  await browser?.close();
  await new Promise((r) => server.close(r));
}
