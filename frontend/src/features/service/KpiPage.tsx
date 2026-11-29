import { useState, type FormEvent } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Empty, ErrorState, Loading } from "@/components/State";
import { Button, Input, Select } from "@/components/ui/controls";
import { Card, Status, Table } from "@/components/ui/surfaces";
import { useAuth } from "@/features/auth/auth";
import {
  dateLabel,
  moneyLabel,
  OperationForm,
  useOperationQuery,
} from "./operations";

const groups = {
  RES: "Hỗ trợ",
  REL: "Độ tin cậy",
  SEC: "An toàn",
  TIM: "Vận chuyển",
  TA: "Thông tin sản phẩm",
  CS: "Hài lòng",
};
const statuses = {
  INSUFFICIENT: "Chưa đủ dữ liệu",
  MET: "Đạt ngưỡng",
  NOT_MET: "Chưa đạt",
};
type Metric = {
  id: string;
  module: keyof typeof groups;
  label: string;
  formula: string;
  unit: "percent" | "score" | "count" | "contacts" | "days" | "vnd";
  value: number | null;
  sample: number;
  minimumSample: number;
  target: number;
  targetSource: "CUSTOM" | "SUGGESTED";
  direction: "min" | "max";
  status: keyof typeof statuses;
  variables?: string[];
  breakdown?: { route: string; sample: number; value: number | null }[];
};
type Report = {
  period: { from: string | null; to: string | null };
  questionnaire: { id: string; label: string; official: boolean };
  metrics: Metric[];
};
type Review = {
  id: string;
  reference: string;
  compliant: boolean;
  note: string;
  createdAt: string;
  reviewer: { name: string };
};

const decimals = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("vi-VN", {
  style: "percent",
  maximumFractionDigits: 2,
});
const unitLabel = {
  percent: "%",
  score: "điểm",
  count: "vụ",
  contacts: "lượt",
  days: "ngày",
  vnd: "VND",
};

function display(value: number | null, unit: Metric["unit"]) {
  if (value === null) return "–";
  if (unit === "percent") return percent.format(value);
  if (unit === "vnd") return moneyLabel(value);
  return decimals.format(value) + " " + unitLabel[unit];
}

function download(report: Report, metrics: Metric[]) {
  const quote = (value: string | number | null) =>
    '"' + String(value ?? "").replaceAll('"', '""') + '"';
  const rows = [
    [
      "Mã",
      "Mô tả",
      "Từ",
      "Đến",
      "Đơn vị",
      "Giá trị",
      "Cỡ mẫu",
      "Ngưỡng",
      "Trạng thái",
      "Công thức",
      "Biến nguồn",
    ],
    ...metrics.map((metric) => [
      metric.id,
      metric.label,
      report.period.from,
      report.period.to,
      unitLabel[metric.unit],
      metric.unit === "percent" && metric.value !== null
        ? metric.value * 100
        : metric.value,
      metric.sample,
      metric.unit === "percent" ? metric.target * 100 : metric.target,
      statuses[metric.status],
      metric.formula,
      metric.variables?.join(" ") ?? "",
    ]),
  ];
  const file = new Blob(
    ["\ufeff" + rows.map((row) => row.map(quote).join(",")).join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "crosscare-kpi-demo.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Results({ metrics }: { metrics: Metric[] }) {
  const chart = metrics
    .filter((metric) => metric.unit === "percent" && metric.value !== null)
    .map((metric) => ({
      id: metric.id,
      actual: metric.value! * 100,
      target: metric.target * 100,
    }));
  return (
    <>
      {chart.length > 0 && (
        <Card className="operation-card">
          <h2>So sánh KPI tỷ lệ với ngưỡng</h2>
          <div className="kpi-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chart}
                margin={{ top: 10, right: 10, bottom: 0, left: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="id" />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(tick: number) => tick + "%"}
                />
                <Tooltip
                  formatter={(value) => percent.format(Number(value) / 100)}
                />
                <Legend />
                <Bar
                  dataKey="actual"
                  name="Thực tế"
                  fill="#17695d"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="target"
                  name="Ngưỡng"
                  fill="#7794a9"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
      <Card className="operation-card">
        <h2>Kết quả và công thức</h2>
        <Table aria-label="Kết quả KPI">
          <thead>
            <tr>
              <th scope="col">Chỉ số</th>
              <th scope="col">Kết quả</th>
              <th scope="col">Mẫu</th>
              <th scope="col">Ngưỡng</th>
              <th scope="col">Trạng thái</th>
              <th scope="col">Công thức</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric) => (
              <tr key={metric.id}>
                <th scope="row">
                  {metric.id} · {metric.label}
                </th>
                <td>{display(metric.value, metric.unit)}</td>
                <td>
                  {metric.sample}
                  {metric.minimumSample > 1 &&
                    " / tối thiểu " + metric.minimumSample}
                </td>
                <td>
                  {metric.direction === "min" ? "≥ " : "≤ "}
                  {display(metric.target, metric.unit)}
                  <small>
                    {metric.targetSource === "CUSTOM"
                      ? "Đã cấu hình"
                      : "Đề xuất"}
                  </small>
                </td>
                <td>
                  <Status
                    tone={
                      metric.status === "MET"
                        ? "positive"
                        : metric.status === "NOT_MET"
                          ? "active"
                          : "neutral"
                    }
                  >
                    {statuses[metric.status]}
                  </Status>
                </td>
                <td className="kpi-formula">
                  {metric.formula}
                  {metric.variables && (
                    <small>Biến nguồn: {metric.variables.join(", ")}</small>
                  )}
                  {metric.breakdown && metric.breakdown.length > 0 && (
                    <small>
                      Theo tuyến:{" "}
                      {metric.breakdown
                        .map(
                          (row) =>
                            row.route +
                            " " +
                            display(row.value, metric.unit) +
                            " (" +
                            row.sample +
                            " đơn)",
                        )
                        .join(" · ")}
                    </small>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}

function Settings({ metrics }: { metrics: Metric[] }) {
  const [selected, setSelected] = useState(metrics[0]?.id);
  const metric = metrics.find((row) => row.id === selected) ?? metrics[0];
  const reviews = useOperationQuery<Review[]>("/kpi/access-reviews");
  const { user } = useAuth();
  const admin = user?.role === "ADMIN";
  return (
    <Card className="operation-card">
      <h2>Cấu hình và rà soát</h2>
      {metric && (
        <section className="operation-section">
          <h3>Ngưỡng đề xuất</h3>
          <label>
            Chỉ số
            <Select
              value={metric.id}
              onChange={(event) => setSelected(event.currentTarget.value)}
            >
              {metrics.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.id} · {row.label}
                </option>
              ))}
            </Select>
          </label>
          {!admin && (
            <p>
              Ngưỡng hiện tại {display(metric.target, metric.unit)}. Quản trị
              viên cấu hình ngưỡng.
            </p>
          )}
          {admin && (
            <OperationForm
              key={metric.id + ":" + metric.target}
              label="Lưu ngưỡng"
              submit={(form) => ({
                path: "/kpi/targets/" + metric.id,
                data: {
                  value:
                    Number(form.get("value")) /
                    (metric.unit === "percent" ? 100 : 1),
                },
              })}
            >
              <label>
                Ngưỡng ({unitLabel[metric.unit]})
                <Input
                  type="number"
                  name="value"
                  required
                  min={metric.unit === "score" ? 1 : 0}
                  max={
                    metric.unit === "percent"
                      ? 100
                      : metric.unit === "score"
                        ? 5
                        : undefined
                  }
                  step={
                    metric.unit === "count" || metric.unit === "vnd" ? 1 : "any"
                  }
                  defaultValue={
                    metric.unit === "percent"
                      ? metric.target * 100
                      : metric.target
                  }
                />
              </label>
            </OperationForm>
          )}
        </section>
      )}
      <section className="operation-section">
        <h3>Rà soát phạm vi truy cập</h3>
        <OperationForm
          label="Lưu lượt rà soát"
          submit={(form) => ({
            path: "/kpi/access-reviews",
            data: {
              reference: form.get("reference"),
              compliant: form.get("compliant") === "yes",
              note: form.get("note"),
            },
          })}
        >
          <label>
            Mã tham chiếu
            <Input name="reference" required maxLength={80} />
          </label>
          <label>
            Kết quả
            <Select name="compliant">
              <option value="yes">Đúng phạm vi</option>
              <option value="no">Sai phạm vi</option>
            </Select>
          </label>
          <label>
            Ghi chú rà soát
            <Input name="note" required maxLength={500} />
          </label>
        </OperationForm>
        {reviews.isPending && <p role="status">Đang tải lượt rà soát…</p>}
        {reviews.isError && (
          <ErrorState
            detail="Không thể tải lượt rà soát."
            retry={() => {
              void reviews.refetch();
            }}
          />
        )}
        {reviews.data?.length === 0 && <p>Chưa có lượt rà soát.</p>}
        <ul className="operation-list">
          {reviews.data?.map((review) => (
            <li key={review.id}>
              <strong>
                {review.reference} ·{" "}
                {review.compliant ? "Đúng phạm vi" : "Sai phạm vi"}
              </strong>
              <small>
                {dateLabel(review.createdAt)} · {review.reviewer.name}
              </small>
              <p>{review.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
}

export function KpiPage() {
  const { user } = useAuth();
  const allowed = user?.role === "ADMIN" || user?.role === "MANAGER";
  const [period, setPeriod] = useState("");
  const [group, setGroup] = useState("");
  const report = useOperationQuery<Report>("/kpi/report" + period, allowed);
  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = new URLSearchParams();
    for (const key of ["from", "to"]) {
      const value = data.get(key);
      if (value) query.set(key, String(value));
    }
    setPeriod(query.size ? "?" + query.toString() : "");
  }
  if (!allowed)
    return (
      <Empty
        title="Không có quyền truy cập"
        detail="Báo cáo dành cho quản lý và quản trị viên."
      />
    );
  const metrics =
    report.data?.metrics.filter(
      (metric) => !group || metric.module === group,
    ) ?? [];
  return (
    <>
      <div className="page-heading">
        <h1>Báo cáo KPI</h1>
        <p>Dữ liệu vận hành giả lập · Kỳ báo cáo theo giờ Việt Nam</p>
        <p>
          Mã KPI_… là chỉ tiêu quản trị vận hành, khác mã biến quan sát của bảng
          hỏi (ví dụ SEC2). Kết quả minh họa khả năng đo lường, không phải kết
          quả nghiên cứu của khóa luận.
          {report.data &&
            !report.data.questionnaire.official &&
            " KPI dựa trên khảo sát dùng " +
              report.data.questionnaire.label.toLowerCase() +
              " (" +
              report.data.questionnaire.id +
              ")."}
        </p>
      </div>
      <Card className="operation-card">
        <form className="operation-form" onSubmit={apply}>
          <label>
            Từ ngày
            <Input name="from" type="date" />
          </label>
          <label>
            Đến ngày
            <Input name="to" type="date" />
          </label>
          <label>
            Module
            <Select
              value={group}
              onChange={(event) => setGroup(event.currentTarget.value)}
            >
              <option value="">Tất cả module</option>
              {Object.entries(groups).map(([id, label]) => (
                <option key={id} value={id}>
                  {id} · {label}
                </option>
              ))}
            </Select>
          </label>
          <Button type="submit">Áp dụng kỳ báo cáo</Button>
          {report.data && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => download(report.data, metrics)}
            >
              Tải CSV
            </Button>
          )}
        </form>
      </Card>
      {report.isPending && <Loading />}
      {report.isError && (
        <ErrorState
          detail={report.error.message}
          retry={() => {
            void report.refetch();
          }}
        />
      )}
      {report.data && (
        <>
          <Results metrics={metrics} />
          <Settings metrics={report.data.metrics} />
        </>
      )}
    </>
  );
}
