import { use } from "react";
import guidanceRaw from "./data/guidance.json?raw";
import bankUrl from "./data/bank.json?url";
import missionsUrl from "./data/missions.json?url";
import type { Profile, ScoredTask } from "./score";

export type { Profile } from "./score";

export const labs = {
  RES: [
    "Khả năng đáp ứng",
    "Phục hồi dịch vụ",
    "Xác minh sự cố và xây dựng phương án hỗ trợ khách hàng.",
  ],
  REL: [
    "Độ tin cậy",
    "Kiểm soát hàng hóa",
    "Đối chiếu SKU, kiểm hàng và đánh giá chất lượng nhà bán.",
  ],
  SEC: [
    "An toàn và bảo mật",
    "Quản trị dữ liệu",
    "Giới hạn phạm vi dữ liệu theo vai trò và mục đích sử dụng.",
  ],
  TIM: [
    "Tính kịp thời",
    "Điều phối logistics",
    "So sánh tuyến, năng lực và thời hạn giao hàng.",
  ],
  TA: [
    "Tính hữu hình",
    "Kiểm duyệt nội dung",
    "Thẩm định hình ảnh, thông số và bản địa hóa sản phẩm.",
  ],
} as const;
export type Lab = keyof typeof labs;
export const codes = Object.keys(labs) as Lab[];
export const profiles: Profile[] = ["easy", "medium", "hard"];
export const profileNames: Record<Profile, string> = {
  easy: "Dễ tính",
  medium: "Trung bình",
  hard: "Khó tính",
};
export const levels = [
  ["E", "Dễ"],
  ["M", "Trung bình"],
  ["H", "Khó"],
] as const;
export type Level = (typeof levels)[number][0];
export const levelName = Object.fromEntries(levels) as Record<Level, string>;

/* ---------- Bài chuyên sâu (ngân hàng 2.0, một quyết định) ---------- */

export interface Option {
  id: string;
  text: string;
  criteria: Record<string, number>;
  experience_criteria: Record<string, number>;
  critical: boolean;
  professional_score: number;
  rationale: string;
  passed: boolean;
  best: boolean;
  customer_outcomes: Record<
    Profile,
    { score: number; reply: string; status: string; satisfied: boolean }
  >;
}
export interface Case {
  id: string;
  attribute: Lab;
  title: string;
  scenario: string;
  policy: string;
  customer_message: string;
  prompt: string;
  difficulty: Level;
  difficulty_label: string;
  implication_id: string;
  implication: string;
  criterion: string;
  source_lines: string;
  options: Option[];
}
export interface Meta {
  disclaimer: string;
  professional_rule: string;
  customer_rule: string;
  axes: { id: string; label: string }[];
  experience_axes: { id: string; label: string }[];
  profiles: Record<Profile, { name: string; description: string }>;
  implications: Record<
    string,
    { title: string; criterion: string; source_lines: string }
  >;
}
export interface Bank {
  questions: Case[];
  meta: Meta;
  byId: Map<string, Case>;
  challenge: Case[];
}

/* ---------- Hồ sơ ba giai đoạn (ngân hàng 9.6) ---------- */

export interface SellerCard {
  name: string;
  entityLabel?: string;
  risk: string;
  metrics: [string, string][];
  note: string;
}
export interface Task extends ScoredTask {
  caseGroup: string;
  caseTitle: string;
  stageIndex: 1 | 2 | 3;
  attribute: Lab;
  caseDifficulty: Level;
  caseDifficultyLabel: string;
  scenario: string;
  rule: string;
  prompt: string;
  type: string;
  selectionLimit: number;
  taskLabel: string;
  implication: string;
  caseInsight: string;
  customerEffect: string;
  sellerCard?: SellerCard;
  sourceType: string;
}
export interface CaseFile {
  group: string;
  title: string;
  attribute: Lab;
  difficulty: Level;
  difficultyLabel: string;
  tasks: Task[];
}
export interface Missions {
  cases: CaseFile[];
  caseById: Map<string, CaseFile>;
  taskById: Map<string, Task>;
}

/* ---------- Tải dữ liệu theo chunk riêng ---------- */

// Hai ngân hàng là tệp JSON tĩnh, tải song song và parse bằng trình duyệt.
async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Không tải được dữ liệu: " + res.status);
  return (await res.json()) as T;
}

let bankPromise: Promise<Bank> | undefined;
let missionsPromise: Promise<Missions> | undefined;

export function loadBank() {
  return (bankPromise ??= fetchJson<{ questions: Case[]; meta: Meta }>(
    bankUrl,
  ).then(({ questions, meta }) => {
    return {
      questions,
      meta,
      byId: new Map(questions.map((q) => [q.id, q])),
      challenge: codes.map((c) =>
        questions.find((q) => q.attribute === c && q.difficulty === "M")!,
      ),
    };
  }));
}

export function loadMissions() {
  return (missionsPromise ??= fetchJson<{ questions: Task[] }>(
    missionsUrl,
  ).then(({ questions: tasks }) => {
    const groups = new Map<string, Task[]>();
    for (const t of tasks)
      groups.set(t.caseGroup, [...(groups.get(t.caseGroup) || []), t]);
    const cases = [...groups.values()].map((list) => {
      const sorted = list.sort((a, b) => a.stageIndex - b.stageIndex);
      const first = sorted[0];
      return {
        group: first.caseGroup,
        title: first.caseTitle,
        attribute: first.attribute,
        // Độ khó của cả hồ sơ, không phải độ khó của nhiệm vụ 1.
        difficulty: first.caseDifficulty,
        difficultyLabel: first.caseDifficultyLabel,
        tasks: sorted,
      };
    });
    return {
      cases,
      caseById: new Map(cases.map((c) => [c.group, c])),
      taskById: new Map(tasks.map((t) => [t.id, t])),
    };
  }));
}

export const useBank = () => use(loadBank());
export const useMissions = () => use(loadMissions());

/* ---------- Hướng dẫn trích từ 9.6 ---------- */

interface Guidance {
  roles: Record<
    string,
    {
      title: string;
      formal: string;
      subtitle: string;
      desc: string;
      scope: string;
    }
  >;
  roleGuidance: Record<
    string,
    Record<
      Lab,
      { scope: string; partners: string; stages: string[]; kpi: string }
    >
  >;
  terms: { term: string; label: string; desc: string }[];
  researchBasis: Record<Lab, { stat: string; focus: string; note: string }>;
}
export const guidance = JSON.parse(guidanceRaw) as Guidance;
export const roleIds = Object.keys(guidance.roles);

export function termsIn(task: Task) {
  const text = [
    task.scenario,
    task.prompt,
    task.rule,
    task.implication,
    task.caseInsight,
    task.customerEffect,
    ...task.options.map((o) => o.text + " " + o.feedback),
    ...(task.sellerCard
      ? [task.sellerCard.note, ...task.sellerCard.metrics.flat()]
      : []),
  ].join(" ");
  let found = guidance.terms.filter((t) =>
    new RegExp(
      "(?<![A-Za-z0-9_])" +
        t.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "(?![A-Za-z0-9_])",
      "i",
    ).test(text),
  );
  if (/Display P3/i.test(text)) found = found.filter((t) => t.term !== "P3");
  if (/API token/i.test(text)) found = found.filter((t) => t.term !== "API");
  return found;
}

/* ---------- Tiện ích ---------- */

export function searchText(value: string) {
  return value
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
}

export function routesIn(s: string) {
  return Array.from(
    s.matchAll(/Tuyến ([ABC]): ([\d /]+) ngày; phí ([\d.,]+) đồng/g),
    (m) => ({ name: m[1], days: m[2].split("/").map(Number), fee: m[3] }),
  );
}
