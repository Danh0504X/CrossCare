/* global document, innerWidth, localStorage */
// Kiểm tra CrossCare Academy V2 (SESSION-044):
// 1. Dữ liệu khớp nguyên văn hai bản demo (2.0 và 9.6).
// 2. score.ts cho kết quả giống hệt submit() gốc của 9.6 (chạy trong sandbox).
// 3. Luồng trình duyệt trên bản build tĩnh, đối chiếu số trên trang Kết quả và CSV.
import assert from "node:assert/strict";
import { readFile, readdir, mkdir } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { pathToFileURL } from "node:url";
import { createServer } from "node:http";
import vm from "node:vm";
import { Buffer } from "node:buffer";
import { chromium } from "playwright";
import { scoreTask, newPlayer } from "../frontend/src/academy/score.ts";

/* ---------- 1. Dữ liệu ---------- */
const scriptBank = (html) =>
  JSON.parse(
    html.match(/<script[^>]+id=["']bank["'][^>]*>([\s\S]*?)<\/script>/)[1],
  );
const data = JSON.parse(
  await readFile("frontend/src/academy/data/bank.json", "utf8"),
);
assert.deepEqual(
  data,
  scriptBank(await readFile("Newdemo/CrossCare_Academy_2.0.html", "utf8")),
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
console.log("2.0 bank: 150 cases, 600 options, 1800 customer outcomes");

const html96 = await readFile("Newdemo/CrossCare_Academy_9.6 (1).html", "utf8");
const bank96 = scriptBank(html96);
const missions = JSON.parse(
  await readFile("frontend/src/academy/data/missions.json", "utf8"),
);
assert.deepEqual(missions.questions, bank96.questions);
const tasks = missions.questions;
const firsts = tasks.filter((t) => t.stageIndex === 1);
assert.equal(tasks.length, 150);
assert.equal(firsts.length, 50);
const count = (xs, f) =>
  xs.reduce((o, x) => ((o[f(x)] = (o[f(x)] || 0) + 1), o), {});
assert.deepEqual(
  count(firsts, (t) => t.caseDifficulty),
  {
    E: 20,
    M: 15,
    H: 15,
  },
);
assert.deepEqual(
  count(tasks, (t) => t.difficulty),
  { E: 50, M: 50, H: 50 },
);
for (const c of codes)
  assert.equal(firsts.filter((t) => t.attribute === c).length, 10);
assert.equal(tasks.filter((t) => t.sellerCard).length, 102);
for (const t of tasks)
  assert.equal(
    new Set(
      tasks
        .filter((x) => x.caseGroup === t.caseGroup)
        .map((x) => x.caseDifficulty),
    ).size,
    1,
  );
const mislabeled = firsts.filter((t) => t.difficulty !== t.caseDifficulty);
assert.equal(mislabeled.length, 27);

const app96 = [...html96.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
function literal(name) {
  let i = app96.search(new RegExp(name + "\\s*="));
  i = app96.indexOf("=", i) + 1;
  while (/\s/.test(app96[i])) i++;
  let depth = 0,
    quote = null;
  for (let k = i; k < app96.length; k++) {
    const ch = app96[k];
    if (quote) {
      if (ch === "\\") k++;
      else if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "{" || ch === "[") depth++;
    else if ((ch === "}" || ch === "]") && !--depth)
      return JSON.parse(
        JSON.stringify(vm.runInNewContext("(" + app96.slice(i, k + 1) + ")")),
      );
  }
}
const guidance = JSON.parse(
  await readFile("frontend/src/academy/data/guidance.json", "utf8"),
);
assert.deepEqual(guidance.roles, literal("ROLES"));
assert.deepEqual(guidance.roleGuidance, literal("ROLE_GUIDANCE"));
assert.deepEqual(guidance.terms, literal("TERM_HELP"));
assert.deepEqual(guidance.researchBasis, literal("RESEARCH_BASIS"));
const source = await readFile("Newdemo/04_RESEARCH_SOURCE.txt", "utf8");
for (const b of Object.values(guidance.researchBasis))
  for (const n of (b.stat + " " + b.focus).match(/\d,\d{3}/g))
    assert.ok(
      source.includes(n),
      "Số liệu nghiên cứu không có trong nguồn: " + n,
    );
console.log(
  "9.6 bank: 50 cases, 150 tasks, 102 seller cards, guidance and research figures match",
);

/* ---------- 2. Chấm điểm: score.ts so với submit() gốc của 9.6 ---------- */
const fnStart = app96.indexOf("function submit(){");
let depth = 0,
  fnEnd = fnStart;
for (let k = app96.indexOf("{", fnStart); k < app96.length; k++) {
  if (app96[k] === "{") depth++;
  else if (app96[k] === "}" && !--depth) {
    fnEnd = k + 1;
    break;
  }
}
const sandbox = vm.createContext({});
vm.runInContext(
  "var active,result,selected,state,sessionXP=0,sessionCorrect=0;" +
    "function save(){}function playSfx(){}function toast(){}function render(){}" +
    app96.slice(fnStart, fnEnd),
  sandbox,
);
function original(task, sel, p) {
  sandbox.active = task;
  sandbox.result = null;
  sandbox.selected = sel;
  sandbox.state = {
    trust: p.trust,
    seller: p.seller,
    xp: p.xp,
    streak: p.streak,
    wrongStreak: p.wrongStreak,
    answered: p.answered,
    correct: p.correct,
    badges: p.badges.map((b) => ({ ...b })),
    history: [],
    customerProfile: p.profile,
    ship: 0,
  };
  vm.runInContext("submit()", sandbox);
  // Sao chép ra realm hiện tại để so sánh sâu.
  return JSON.parse(JSON.stringify({ s: sandbox.state, r: sandbox.result }));
}
function same(task, sel, p) {
  const { s, r } = original(task, sel, p);
  const { player, result } = scoreTask(task, sel, p);
  const ctx = task.id + " " + sel.join("+") + " " + JSON.stringify(p);
  for (const k of [
    "trust",
    "seller",
    "xp",
    "streak",
    "wrongStreak",
    "answered",
    "correct",
  ])
    assert.equal(player[k], s[k], k + " " + ctx);
  assert.deepEqual(player.badges, s.badges, "badges " + ctx);
  assert.equal(result.business, r.business, "business " + ctx);
  assert.equal(result.exact, r.correct, "exact " + ctx);
  assert.equal(result.partial, r.partial, "partial " + ctx);
  assert.equal(result.xp, r.xp, "xp " + ctx);
  assert.equal(result.trustDelta, r.trustDelta, "trustDelta " + ctx);
  assert.equal(result.sellerDelta, r.sellerDelta, "sellerDelta " + ctx);
  return player;
}
function combos(ids, k, start = 0, acc = [], out = []) {
  if (acc.length === k) out.push([...acc]);
  else
    for (let i = start; i < ids.length; i++)
      combos(ids, k, i + 1, [...acc, ids[i]], out);
  return out;
}
let checks = 0;
for (const t of tasks)
  for (const sel of combos(
    t.options.map((o) => o.id),
    t.selectionLimit,
  ))
    for (const profile of ["easy", "medium", "hard"])
      for (const [wrongStreak, streak] of [
        [0, 0],
        [1, 2],
        [2, 6],
      ]) {
        same(t, sel, {
          ...newPlayer(),
          profile,
          wrongStreak,
          streak,
          trust: 50 + wrongStreak * 20,
          seller: 98 - streak * 10,
        });
        checks++;
      }
let seed = 44;
const rand = () =>
  (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let run = 0; run < 40; run++) {
  let p = { ...newPlayer(), profile: ["easy", "medium", "hard"][run % 3] };
  for (let i = 0; i < 60; i++) {
    const t = tasks[Math.floor(rand() * tasks.length)];
    const sel =
      rand() < 0.45
        ? [...t.correctValues]
        : combos(
            t.options.map((o) => o.id),
            t.selectionLimit,
          ).sort(() => rand() - 0.5)[0];
    p = same(t, sel, p);
    checks++;
  }
}
console.log(
  `Scoring parity with 9.6 submit(): ${checks} submissions identical`,
);

/* ---------- Nhạc nền: đúng tệp của 9.6 ---------- */
const music96 = Buffer.from(
  html96.match(
    /<audio id="ccBackgroundMusic"[^>]*src="data:audio\/mpeg;base64,([^"]+)"/,
  )[1],
  "base64",
);
assert.ok(
  music96.equals(
    await readFile("frontend/src/academy/assets/background-music.mp3"),
  ),
);
const distMusic = (await readdir("frontend/dist/assets")).filter((f) =>
  /^background-music-[\w-]+\.mp3$/.test(f),
);
assert.equal(distMusic.length, 1);
assert.ok(
  music96.equals(await readFile("frontend/dist/assets/" + distMusic[0])),
);
console.log(`Background music: ${music96.length} bytes, identical to 9.6`);

/* ---------- 3. Trình duyệt ---------- */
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
      {
        ".js": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".json": "application/json",
        ".mp3": "audio/mpeg",
      }[extname(path)],
    );
    // Hỗ trợ Range như static host thật để trình duyệt phát và lặp nhạc.
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || "");
    res.setHeader("Accept-Ranges", "bytes");
    if (range) {
      const start = Number(range[1] || 0),
        end = range[2] ? Number(range[2]) : body.length - 1;
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${body.length}`,
        "Content-Length": end - start + 1,
      });
      res.end(body.subarray(start, end + 1));
      return;
    }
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
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  async function shot(name) {
    await page.waitForTimeout(260);
    await page.screenshot({ path: out + "/" + name + ".png" });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow",
    );
  }
  const stored = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("crosscare-academy-cases-v1") || "null"),
    );

  await page.goto(
    pathToFileURL(resolve("Newdemo/CrossCare_Academy_2.0.html")).href,
  );
  assert.ok(await page.locator("button").count());

  await page.goto(base);
  await page
    .getByRole("heading", { name: "Mỗi quyết định đều tạo ra kết quả" })
    .waitFor();
  assert.match(
    await page.locator(".statusbar").innerText(),
    /Hài lòng\s*55[\s\S]*Nhà bán\s*60/,
  );
  await shot("dashboard");

  // Âm thanh: chưa mở trước cử chỉ; mở ngay ở lần bấm đầu tiên.
  const audioState = () =>
    page.evaluate(() => document.documentElement.dataset.audio ?? "");
  assert.equal(await audioState(), "");
  const musicBtn = page
    .locator(".statusbar")
    .getByRole("button", { name: /Nhạc nền/ });
  assert.equal(await musicBtn.getAttribute("aria-pressed"), "false");
  await musicBtn.click();
  assert.equal(await audioState(), "ready");
  await page.waitForFunction(
    () =>
      document
        .querySelector(".statusbar .music-toggle")
        ?.getAttribute("aria-pressed") === "true",
  );
  assert.match(await musicBtn.innerText(), /Đang phát/);
  await page.locator(".statusbar .music-volume input").fill("50");
  assert.equal(
    await page.evaluate(() =>
      localStorage.getItem("crosscare-academy-music-volume"),
    ),
    "50",
  );
  await shot("music-on");
  await musicBtn.click();
  await page.waitForFunction(
    () =>
      document
        .querySelector(".statusbar .music-toggle")
        ?.getAttribute("aria-pressed") === "false",
  );

  // Thư viện hồ sơ ba giai đoạn: 50 hồ sơ, nhãn độ khó theo hồ sơ.
  await page.goto(base + "/#/labs");
  assert.equal(await page.locator(".case-card").count(), 50);
  const wrong = mislabeled[0];
  const card = page.locator(".case-card", { hasText: wrong.caseTitle });
  assert.equal(
    (
      await card.locator(".chip.level-" + wrong.caseDifficulty).innerText()
    ).trim(),
    wrong.caseDifficultyLabel,
  );
  await page.getByLabel("Độ khó").selectOption("H");
  assert.equal(await page.locator(".case-card").count(), 15);
  await shot("missions");

  // Chơi trọn một hồ sơ và đối chiếu từng bước với score.ts.
  const group = firsts.find((f) =>
    tasks.some(
      (t) =>
        t.caseGroup === f.caseGroup && t.stageIndex === 2 && t.sellerRelated,
    ),
  ).caseGroup;
  const caseTasks = tasks
    .filter((t) => t.caseGroup === group)
    .sort((a, b) => a.stageIndex - b.stageIndex);
  await page.goto(base + "/#/case/" + group);
  await page.getByRole("button", { name: /Bắt đầu hồ sơ/ }).click();
  let expected = newPlayer();
  const plan = [
    [...caseTasks[0].correctValues],
    caseTasks[1].options
      .filter((o) => !o.correct)
      .slice(0, 2)
      .map((o) => o.id),
    [
      caseTasks[2].correctValues[0],
      caseTasks[2].options.find((o) => !o.correct).id,
    ],
  ];
  for (const [i, sel] of plan.entries()) {
    const t = caseTasks[i];
    const submitBtn = page.getByRole("button", { name: "Gửi câu trả lời" });
    for (const [n, id] of sel.entries()) {
      assert.equal(
        await submitBtn.isDisabled(),
        true,
        "gửi khi chưa đủ lựa chọn",
      );
      await page
        .locator(".option", {
          has: page.locator(".letter", { hasText: new RegExp("^" + id + "$") }),
        })
        .click();
      if (n === 0 && i === 0) await shot("case-stage");
    }
    if (i === 1) {
      await page.reload();
      await page.locator(".option").first().waitFor();
      for (const id of sel)
        await page
          .locator(".option", {
            has: page.locator(".letter", {
              hasText: new RegExp("^" + id + "$"),
            }),
          })
          .click();
    }
    await submitBtn.click();
    await page.locator("#stage-result").waitFor();
    const { player, result } = scoreTask(t, sel, expected);
    expected = player;
    const text = await page.locator("#stage-result").innerText();
    assert.match(text, new RegExp(result.business + "/100"));
    assert.match(text, new RegExp("\\+" + result.xp + " XP"));
    if (result.trustDelta)
      assert.match(text, new RegExp(result.trustBefore + " → " + player.trust));
    const s = await stored();
    assert.equal(s.player.trust, player.trust);
    assert.equal(s.player.seller, player.seller);
    assert.equal(s.player.xp, player.xp);
    assert.equal(s.history.length, i + 1);
    assert.match(
      await page.locator(".statusbar").innerText(),
      new RegExp("Hài lòng\\s*" + player.trust),
    );
    if (i === 2) await shot("case-result");
    await page
      .getByRole("button", {
        name: i === 2 ? "Hoàn thành hồ sơ" : /Tiếp tục câu hỏi/,
      })
      .click();
  }
  await page.locator(".finish").waitFor();
  const finalXp = expected.xp;
  assert.match(
    await page.locator(".finish h2").innerText(),
    new RegExp("\\+" + finalXp + " XP"),
  );

  // Bài chuyên sâu: năm phòng.
  await page.goto(base + "/#/labs/RES?bo=chuyen-sau");
  await page.getByLabel("Độ khó").selectOption("H");
  assert.equal(await page.locator(".labrow").count(), 10);
  await page.getByRole("button", { name: /Luyện ngẫu nhiên/ }).click();
  assert.ok(page.url().includes("series="));
  for (const c of codes) {
    await page.goto(base + "/#/arena/" + c + "-E01");
    const desk = page.locator(".desk");
    await desk.waitFor();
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
    await page.locator(".option").first().click();
    await page.getByRole("button", { name: "Xác nhận quyết định" }).click();
    await page.locator("#debrief").waitFor();
    if (c === "TA") await shot("debrief");
  }
  await page.goto(base + "/#/challenge");
  await page.getByText("Bắt đầu thử thách").click();
  for (const c of codes) {
    assert.ok(page.url().includes(c + "-M01"));
    await page.locator(".option").first().click();
    await page.getByRole("button", { name: "Xác nhận quyết định" }).click();
    await page.locator("#debrief .actions a.cta").click();
  }

  // Trang Kết quả: số trên trang khớp dữ liệu lưu, CSV đủ dòng và cột.
  await page.goto(base + "/#/report");
  await page.reload();
  await page.getByText("Lịch sử", { exact: true }).waitFor();
  const tiles = await page.getByTestId("report-tiles").innerText();
  assert.match(tiles, /1\s*\/50/);
  assert.match(tiles, /3\s*\/150/);
  assert.match(tiles, /10\s*\/150/);
  assert.match(tiles, /10 lượt/);
  assert.match(tiles, new RegExp(expected.trust + "\\s*· " + expected.seller));
  const relRow = page.locator(".heat tbody tr", {
    hasText: caseTasks[0].attribute,
  });
  assert.match(await relRow.locator("td.sum").innerText(), /1\/10/);
  await page
    .getByRole("heading", { name: "Bài chuyên sâu (10 lượt)" })
    .waitFor();
  await shot("report");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Xuất CSV" }).click(),
  ]);
  const csv = (await readFile(await download.path(), "utf8")).replace(
    /^\uFEFF/,
    "",
  );
  const rows = csv
    .split("\r\n")
    .map((r) => r.match(/("([^"]|"")*"|[^,]*)(,|$)/g).slice(0, -1));
  assert.equal(rows.length, 1 + 3 + 10);
  for (const r of rows) assert.equal(r.length, rows[0].length, "CSV cột lệch");
  assert.equal(
    rows.filter((r) => r[0].startsWith("Hồ sơ ba giai đoạn")).length,
    3,
  );

  // Hồ sơ của tôi: bảng xếp hạng phiên có một dòng, mất khi mở phiên mới.
  await page.goto(base + "/#/profile");
  await page
    .getByRole("heading", { name: "Bảng xếp hạng phiên này" })
    .waitFor();
  assert.equal(await page.locator("#bang-xep-hang tbody tr").count(), 1);
  assert.match(
    await page.locator("#bang-xep-hang").innerText(),
    new RegExp(String(finalXp)),
  );
  await shot("profile");
  const other = await context.newPage();
  await other.goto(base + "/#/profile");
  await other
    .getByText("Chưa có hồ sơ nào hoàn thành trong phiên này.")
    .waitFor();
  await other.close();

  await page.goto(base + "/#/research");
  await page.getByText("Cách chấm hồ sơ ba giai đoạn").waitFor();
  await page.goto(base + "/#/missions");
  await page.waitForURL(/#\/labs$/);

  for (const w of [1024, 390]) {
    await page.setViewportSize({ width: w, height: 850 });
    await page.goto(base);
    await page.locator(".hero").waitFor();
    await shot("dashboard-" + w);
    await page.goto(base + "/#/case/" + firsts[w === 390 ? 2 : 1].caseGroup);
    await page.getByRole("button", { name: /Bắt đầu hồ sơ/ }).click();
    await shot("case-" + w);
    await page.goto(base + "/#/arena/TA-E01");
    await page.locator(".desk").waitFor();
    await shot("arena-" + w);
  }
  assert.deepEqual(errors, []);
  await page.goto(base);
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent),
    "Đến nội dung chính",
  );
  await page.keyboard.press("Enter");
  assert.equal(
    await page.evaluate(() => document.activeElement?.id),
    "academy-main",
  );
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Điều hướng học viện" })
    .getByRole("link", { name: "Kết quả" })
    .click();
  await page.getByRole("heading", { name: "Kết quả thực hành" }).waitFor();
  assert.equal(
    await page
      .getByRole("button", { name: "Menu", exact: true })
      .getAttribute("aria-expanded"),
    "false",
  );
  console.log(
    "Browser: case play and resume, scoring on screen, 5 labs, challenge, report tiles, CSV, session board, viewports passed",
  );
} finally {
  await browser?.close();
  await new Promise((r) => server.close(r));
}
