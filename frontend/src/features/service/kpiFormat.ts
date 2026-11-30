import { moneyLabel } from "./operations";

// Shared by the KPI report and the overview so the overview does not load the
// chart library that the report page bundles.
export const kpiStatuses = {
  INSUFFICIENT: "Chưa đủ dữ liệu",
  MET: "Đạt ngưỡng",
  NOT_MET: "Chưa đạt",
};
export const kpiTones = {
  INSUFFICIENT: "neutral",
  MET: "positive",
  NOT_MET: "warning",
} as const;

export type KpiUnit =
  "percent" | "score" | "count" | "contacts" | "days" | "vnd";
export type KpiMetric = {
  id: string;
  module: "RES" | "REL" | "SEC" | "TIM" | "TA" | "CS";
  label: string;
  formula: string;
  unit: KpiUnit;
  value: number | null;
  sample: number;
  minimumSample: number;
  target: number;
  targetSource: "CUSTOM" | "SUGGESTED";
  direction: "min" | "max";
  status: keyof typeof kpiStatuses;
  variables?: string[];
  breakdown?: { route: string; sample: number; value: number | null }[];
};

const decimals = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
export const percent = new Intl.NumberFormat("vi-VN", {
  style: "percent",
  maximumFractionDigits: 2,
});
export const unitLabel: Record<KpiUnit, string> = {
  percent: "%",
  score: "điểm",
  count: "vụ",
  contacts: "lượt",
  days: "ngày",
  vnd: "VND",
};

export function display(value: number | null, unit: KpiUnit) {
  if (value === null) return "Chưa đủ dữ liệu";
  if (unit === "percent") return percent.format(value);
  if (unit === "vnd") return moneyLabel(value);
  return decimals.format(value) + " " + unitLabel[unit];
}
