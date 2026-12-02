import {
  codes,
  levels,
  profileNames,
  labs,
  type Bank,
  type Lab,
  type Level,
  type Missions,
  type Option,
  type Case,
  type Profile,
} from "./model";
import type { RawAttempt, TaskRecord } from "./store";

/* Một nguồn số liệu: trang Tổng quan, Kết quả, CSV và kiểm thử đều gọi các hàm này. */

export interface Attempt {
  q: Case;
  o: Option;
  profile: Profile;
  time: string;
  op: number;
  score: number;
  passed: boolean;
}

export function resolveAttempts(bank: Bank, raw: RawAttempt[]): Attempt[] {
  return raw.flatMap((x) => {
    const q = bank.byId.get(x?.qid);
    const o = q?.options.find((o) => o.id === x.option);
    return q &&
      o &&
      x.profile in profileNames &&
      Number.isFinite(Date.parse(x.time))
      ? [
          {
            q,
            o,
            profile: x.profile,
            time: x.time,
            op: o.professional_score,
            score: o.customer_outcomes[x.profile].score,
            passed: o.passed,
          },
        ]
      : [];
  });
}

const mean = (xs: number[]) =>
  xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null;

export function bankStats(bank: Bank, attempts: Attempt[]) {
  const latest = new Map<string, Attempt>();
  const best = new Map<string, number>();
  for (const a of attempts) {
    latest.set(a.q.id, a);
    best.set(a.q.id, Math.max(best.get(a.q.id) ?? 0, a.op));
  }
  const last = [...latest.values()];
  return {
    total: bank.questions.length,
    attempts: attempts.length,
    unique: latest.size,
    latestOp: mean(last.map((a) => a.op)),
    latestScore: mean(last.map((a) => a.score)),
    bestOp: mean([...best.values()]),
    passedLatest: last.filter((a) => a.passed).length,
    perLab: Object.fromEntries(
      codes.map((c) => [
        c,
        {
          done: last.filter((a) => a.q.attribute === c).length,
          total: bank.questions.filter((q) => q.attribute === c).length,
        },
      ]),
    ) as Record<Lab, { done: number; total: number }>,
    /** Tiêu chí dưới mức tối đa (2) ở lần làm gần nhất của mỗi hồ sơ. */
    weak: bank.meta.axes.map((axis) => ({
      label: axis.label,
      count: last.filter((a) => (a.o.criteria[axis.id] ?? 0) < 2).length,
      of: last.length,
    })),
    latest,
  };
}

export function caseStats(m: Missions, history: TaskRecord[]) {
  const known = history.filter((r) => m.taskById.has(r.id));
  const doneTasks = new Set(known.map((r) => r.id));
  const progress = (group: string) => {
    const c = m.caseById.get(group);
    const n = c ? c.tasks.filter((t) => doneTasks.has(t.id)).length : 0;
    return {
      done: n,
      status: n === 0 ? "new" : n === 3 ? "done" : ("started" as const),
    } as { done: number; status: "new" | "started" | "done" };
  };
  const doneCases = m.cases.filter((c) => progress(c.group).status === "done");
  const cell = (lab: Lab, level: Level) => {
    const all = m.cases.filter(
      (c) => c.attribute === lab && c.difficulty === level,
    );
    return {
      done: all.filter((c) => progress(c.group).status === "done").length,
      total: all.length,
    };
  };
  const stages = [1, 2, 3].map((stage) => {
    const rs = known.filter((r) => r.stage === stage);
    return {
      stage,
      label: ["Nhận diện", "Phân loại", "Xử lý"][stage - 1],
      attempts: rs.length,
      exact: rs.filter((r) => r.exact).length,
      business: mean(rs.map((r) => r.business)),
    };
  });
  return {
    totalCases: m.cases.length,
    totalTasks: m.taskById.size,
    answers: known.length,
    doneTasks: doneTasks.size,
    doneCases: doneCases.length,
    startedCases: m.cases.filter((c) => progress(c.group).status === "started")
      .length,
    exact: known.filter((r) => r.exact).length,
    progress,
    matrix: codes.map((lab) => ({
      lab,
      cells: levels.map(([level]) => ({ level, ...cell(lab, level) })),
    })),
    perLab: Object.fromEntries(
      codes.map((c) => {
        const all = m.cases.filter((x) => x.attribute === c);
        return [
          c,
          {
            done: all.filter((x) => progress(x.group).status === "done").length,
            total: all.length,
          },
        ];
      }),
    ) as Record<Lab, { done: number; total: number }>,
    stages,
    trend: known.map((r, i) => ({
      n: i + 1,
      id: r.id,
      trust: r.trustAfter,
      seller: r.sellerAfter,
      time: r.time,
    })),
  };
}

/* ---------- CSV ---------- */

const cell = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n;]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
};
export function toCsv(rows: unknown[][]) {
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

export function historyRows(
  m: Missions,
  history: TaskRecord[],
  attempts: Attempt[],
) {
  const rows: unknown[][] = [
    [
      "Bộ bài",
      "Mã",
      "Phòng",
      "Độ khó",
      "Bước",
      "Lựa chọn",
      "Điểm xử lý/nghiệp vụ",
      "Đạt",
      "Nhóm khách",
      "Hài lòng của quyết định",
      "Hài lòng tích lũy sau lượt",
      "Thay đổi hài lòng",
      "Nhà bán sau lượt",
      "Thay đổi nhà bán",
      "XP",
      "Thời gian",
    ],
  ];
  for (const r of history) {
    const t = m.taskById.get(r.id);
    if (!t) continue;
    rows.push([
      "Hồ sơ ba giai đoạn",
      r.id,
      labs[t.attribute][1],
      t.caseDifficultyLabel,
      r.stage + "/3",
      r.selected.join("+"),
      r.business,
      r.exact ? "Có" : "Không",
      profileNames[r.profile],
      "",
      r.trustAfter,
      r.trustDelta,
      r.sellerAfter,
      r.sellerDelta,
      r.xp,
      r.time,
    ]);
  }
  for (const a of attempts)
    rows.push([
      "Bài chuyên sâu",
      a.q.id,
      labs[a.q.attribute][1],
      a.q.difficulty_label,
      "",
      a.o.id,
      a.op,
      a.passed ? "Có" : "Không",
      profileNames[a.profile],
      a.score,
      "",
      "",
      "",
      "",
      "",
      a.time,
    ]);
  return rows;
}
