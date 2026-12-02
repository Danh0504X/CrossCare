import raw from "./data/bank.json?raw";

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
export type Profile = "easy" | "medium" | "hard";
export const profiles: Profile[] = ["easy", "medium", "hard"];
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
  difficulty: string;
  difficulty_label: string;
  implication_id: string;
  implication: string;
  criterion: string;
  source_lines: string;
  options: Option[];
}
interface Meta {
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
export const { questions, meta } = JSON.parse(raw) as {
  questions: Case[];
  meta: Meta;
};
export const key = "crosscare-academy-150-v2";
export interface Attempt {
  qid: string;
  option: string;
  profile: Profile;
  op: number;
  score: number;
  sat: boolean;
  time: string;
}
export function result(
  q: Case,
  o: Option,
  p: Profile,
  time = new Date().toISOString(),
): Attempt {
  const r = o.customer_outcomes[p];
  return {
    qid: q.id,
    option: o.id,
    profile: p,
    op: o.professional_score,
    score: r.score,
    sat: r.satisfied,
    time,
  };
}
export function readAttempts(): Attempt[] {
  try {
    const a: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(a)) return [];
    return a.flatMap((x) => {
      const q = questions.find((q) => q.id === x?.qid),
        o = q?.options.find((o) => o.id === x.option);
      return q &&
        o &&
        profiles.includes(x.profile) &&
        Number.isFinite(Date.parse(x.time))
        ? [result(q, o, x.profile, x.time)]
        : [];
    });
  } catch {
    return [];
  }
}
export function routesIn(s: string) {
  return Array.from(
    s.matchAll(/Tuyến ([ABC]): ([\d /]+) ngày; phí ([\d.,]+) đồng/g),
    (m) => ({ name: m[1], days: m[2].split("/").map(Number), fee: m[3] }),
  );
}
export const challenge = codes.map((c) =>
  questions.find((q) => q.attribute === c && q.difficulty === "M")!,
);
