// Pure scoring for the three-stage cases. Mirrors submit() in
// Newdemo/CrossCare_Academy_9.6 (1).html. No runtime imports, so
// scripts/verify-academy.mjs can load this file directly in Node.

export type Profile = "easy" | "medium" | "hard";
export type TaskType = "diagnosis" | "classification" | "action";

export interface TaskOption {
  id: string;
  text: string;
  correct: boolean;
  feedback: string;
  trustImpact: number;
  sellerImpact: number;
}

export interface ScoredTask {
  id: string;
  taskType: TaskType;
  sellerRelated: boolean;
  correctValues: string[];
  options: TaskOption[];
}

export interface Player {
  name: string;
  role: string;
  profile: Profile;
  xp: number;
  trust: number;
  seller: number;
  streak: number;
  wrongStreak: number;
  answered: number;
  correct: number;
  badges: { name: string; desc: string }[];
}

export interface TaskResult {
  business: number;
  exact: boolean;
  partial: boolean;
  hit: number;
  miss: number;
  xp: number;
  trustBefore: number;
  trustDelta: number;
  sellerBefore: number;
  sellerDelta: number;
  newBadges: string[];
}

export const START_TRUST = 55;
export const START_SELLER = 60;
export const TREE_THRESHOLD = 70;

export function newPlayer(name = "Người chơi"): Player {
  return {
    name,
    role: "platform",
    profile: "medium",
    xp: 0,
    trust: START_TRUST,
    seller: START_SELLER,
    streak: 0,
    wrongStreak: 0,
    answered: 0,
    correct: 0,
    badges: [],
  };
}

export const buyerScale: Record<
  Profile,
  { good: number; partial: number; bad: number; overpromise: number }
> = {
  easy: { good: 3, partial: -1, bad: -6, overpromise: 3 },
  medium: { good: 2, partial: -3, bad: -9, overpromise: 2 },
  hard: { good: 1, partial: -5, bad: -12, overpromise: 1 },
};

export const baseXP: Record<TaskType, number> = {
  diagnosis: 50,
  classification: 70,
  action: 110,
};

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export const badgeRules: {
  name: string;
  desc: string;
  test: (p: Player) => boolean;
}[] = [
  {
    name: "Người mới vào ca",
    desc: "Hoàn thành nhiệm vụ đầu tiên.",
    test: (p) => p.answered === 1,
  },
  {
    name: "Chuỗi phân tích chuẩn",
    desc: "Đạt 3 nhiệm vụ chính xác liên tiếp.",
    test: (p) => p.streak >= 3,
  },
  {
    name: "Giữ chân khách hàng",
    desc: "Mức hài lòng khách hàng đạt 85.",
    test: (p) => p.trust >= 85,
  },
  {
    name: "Người bảo vệ nhà bán hàng",
    desc: "Quản lý nhà bán hàng đạt 80.",
    test: (p) => p.seller >= 80,
  },
  {
    name: "Người phân tích tình huống",
    desc: "Đạt 10 nhiệm vụ chính xác.",
    test: (p) => p.correct >= 10,
  },
];

/** Scores one submission and returns the updated player (input untouched). */
export function scoreTask(
  task: ScoredTask,
  selected: string[],
  before: Player,
): { player: Player; result: TaskResult } {
  const p: Player = { ...before, badges: [...before.badges] };
  const chosen = task.options.filter((o) => selected.includes(o.id));
  const hit = chosen.filter((o) => o.correct).length;
  const miss = chosen.length - hit;
  const exact = hit === task.correctValues.length && miss === 0;
  const business = clamp(
    Math.round((hit / task.correctValues.length) * 100 - miss * 10),
    0,
    100,
  );
  const partial = !exact && business >= 35;

  const trustBefore = p.trust;
  let trustDelta = 0;
  if (task.taskType === "action") {
    const s = buyerScale[p.profile];
    trustDelta = exact
      ? s.good
      : chosen.some((o) => !o.correct && o.trustImpact > 0)
        ? s.overpromise
        : partial
          ? s.partial
          : s.bad;
    if (trustDelta < 0 && p.wrongStreak >= 1) trustDelta -= 2;
    trustDelta = clamp(trustDelta, -14, 3);
    p.trust = clamp(p.trust + trustDelta, 0, 100);
  }

  const sellerBefore = p.seller;
  let sellerDelta = 0;
  if (task.sellerRelated) {
    sellerDelta = exact
      ? task.taskType === "classification"
        ? 2
        : 3
      : partial
        ? 1
        : chosen.reduce((n, o) => n + (o.sellerImpact || 0), 0);
    sellerDelta = clamp(sellerDelta, -7, 3);
    p.seller = clamp(p.seller + sellerDelta, 0, 100);
  }

  const base = baseXP[task.taskType];
  let xp = exact ? base : partial ? Math.round((base * business) / 100) : 10;
  const streak = exact ? p.streak + 1 : 0;
  xp += exact ? Math.min(50, Math.max(0, streak - 1) * 10) : 0;
  p.streak = streak;
  if (task.taskType === "action")
    p.wrongStreak = trustDelta < 0 ? p.wrongStreak + 1 : 0;
  p.xp += xp;
  p.answered += 1;
  if (exact) p.correct += 1;

  const newBadges: string[] = [];
  for (const b of badgeRules)
    if (b.test(p) && !p.badges.some((x) => x.name === b.name)) {
      p.badges.push({ name: b.name, desc: b.desc });
      newBadges.push(b.name);
    }

  return {
    player: p,
    result: {
      business,
      exact,
      partial,
      hit,
      miss,
      xp,
      trustBefore,
      trustDelta,
      sellerBefore,
      sellerDelta,
      newBadges,
    },
  };
}

export function trustLabel(v: number) {
  return v >= 85
    ? "Khách trung thành"
    : v >= 65
      ? "Đang hài lòng"
      : v >= 45
        ? "Trung tính"
        : v >= 25
          ? "Đang mất niềm tin"
          : "Niềm tin nghiêm trọng";
}

export function sellerLabel(v: number) {
  return v >= 85
    ? "Quản trị tốt"
    : v >= 70
      ? "Đang kiểm soát"
      : v >= 50
        ? "Cần theo dõi"
        : "Rủi ro quản trị cao";
}
