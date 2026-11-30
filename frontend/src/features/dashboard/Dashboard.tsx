import { ErrorState, RefreshWarning } from "@/components/State";
import { Link } from "react-router-dom";
import { Card, Status } from "@/components/ui/surfaces";
import { Orders } from "@/features/orders/Orders";
import { portalFor, useAuth, type Role } from "@/features/auth/auth";
import { PageHeading } from "@/layouts/PortalChrome";
import { modules, seesModule } from "@/routes/modules";
import {
  display,
  kpiStatuses,
  kpiTones,
  type KpiMetric,
} from "@/features/service/kpiFormat";
import {
  useOperationQuery,
  type Shipments,
} from "@/features/service/operations";

type Ticket = {
  id: string;
  status: "OPEN" | "ACCEPTED" | "RESOLVED";
  assignee: { id: string } | null;
  receiptReview: { reviewStatus: "PENDING" | "VERIFIED" | "DISMISSED" } | null;
  options: { status: string }[];
};
type RelOrder = {
  id: string;
  status: string;
  receipt: unknown;
  corrections: { status: string }[];
};
type Feedback = { id: string; needsReview?: boolean; outcome: string | null };
type Surveys = {
  settings: { kind: string; active: boolean }[];
  orders: { id: string; status: string }[];
  tickets: { id: string }[];
  responses: {
    kind: string;
    orderId: string | null;
    ticketId: string | null;
  }[];
};
type Task = {
  label: string;
  count: number;
  to: string;
  // Admin oversees these queues; Manager and operational roles act on them.
  oversight?: boolean;
};

const staff: Role[] = ["ADMIN", "MANAGER", "SUPPORT_STAFF"];
const descriptions: Record<Role, string> = {
  ADMIN:
    "Theo dõi chỉ tiêu và dữ liệu nền. Quản trị viên giám sát nghiệp vụ, không trực tiếp phê duyệt.",
  MANAGER: "Việc chờ phê duyệt và chỉ tiêu chất lượng dịch vụ.",
  SUPPORT_STAFF: "Hồ sơ và góp ý trong phạm vi bạn phụ trách.",
  LOGISTICS_PARTNER: "Đơn được giao cho bạn và yêu cầu điều phối giao nhận.",
  CUSTOMER: "Đơn hàng của bạn và các việc cần bạn phản hồi.",
};

function TaskCard({ task }: { task: Task }) {
  return (
    <Card className={"task-card" + (task.count ? " task-open" : "")}>
      <span className="task-count">{task.count}</span>
      <span className="task-label">{task.label}</span>
      {task.oversight && <small>Giám sát</small>}
      <Link to={task.to}>
        {task.count && !task.oversight ? "Xử lý" : "Xem"}
      </Link>
    </Card>
  );
}

function useTasks(role: Role, root: string) {
  const tickets = useOperationQuery<Ticket[]>(
    "/res/tickets",
    role !== "LOGISTICS_PARTNER",
  );
  const alerts = useOperationQuery<
    { delayAlertId: string; delayTicketId: string | null }[]
  >("/res/delay-alerts", staff.includes(role));
  const rel = useOperationQuery<RelOrder[]>(
    "/rel/orders",
    role !== "LOGISTICS_PARTNER",
  );
  const shipments = useOperationQuery<Shipments>("/tim/shipments");
  const feedback = useOperationQuery<Feedback[]>(
    "/cs/feedback",
    staff.includes(role),
  );
  const surveys = useOperationQuery<Surveys>(
    "/cs/surveys",
    role === "CUSTOMER",
  );
  const queries = [
    shipments,
    ...(role === "LOGISTICS_PARTNER" ? [] : [tickets, rel]),
    ...(staff.includes(role) ? [alerts, feedback] : []),
    ...(role === "CUSTOMER" ? [surveys] : []),
  ];
  return {
    queries,
    tasks: queries.every((query) => query.data) ? buildTasks() : null,
  };

  function buildTasks(): Task[] {
    const queue = (path: string, key: string, ids: string[]) =>
      root +
      "/" +
      path +
      (ids.length > 0 && ids.every((id) => id === ids[0])
        ? "?" + new URLSearchParams({ [key]: ids[0] })
        : "");
    const open = (tickets.data ?? []).filter(
      (row) => row.status !== "RESOLVED",
    );
    const orders = shipments.data?.orders ?? [];
    const pendingRequests = orders.flatMap((order) =>
      order.deliveryRequests
        .filter((request) => request.status === "PENDING")
        .map(() => order.id),
    );
    const receiptReviews = open.filter(
      (row) => row.receiptReview?.reviewStatus === "PENDING",
    );
    const awaitingApproval = open
      .filter((row) => row.status === "OPEN")
      .flatMap((row) =>
        row.options
          .filter((option) => option.status === "PROPOSED")
          .map(() => row.id),
      );
    const newAlerts = (alerts.data ?? []).filter(
      (alert) => !alert.delayTicketId,
    );
    const unassigned = open.filter((row) => !row.assignee);
    const confirmed = orders.filter((order) => order.status === "CONFIRMED");
    const inTransit = orders.filter((order) => order.status === "IN_TRANSIT");
    const outstanding = orders.filter((order) => order.status !== "DELIVERED");
    const reviewQueue = (feedback.data ?? []).filter(
      (row) => row.needsReview && !row.outcome,
    );
    const corrections = (rel.data ?? []).flatMap((order) =>
      order.corrections
        .filter((request) => request.status === "PENDING")
        .map(() => order.id),
    );
    const atRisk = orders.filter((order) => order.lateRisk || order.stalled);

    switch (role) {
      case "MANAGER":
        return [
          {
            label: "Hồ sơ hỗ trợ chưa phân công",
            count: unassigned.length,
            to: queue(
              "res",
              "ticket",
              unassigned.map((row) => row.id),
            ),
          },
          {
            label: "Phương án chờ duyệt",
            count: awaitingApproval.length,
            to: queue("res", "ticket", awaitingApproval),
          },
          {
            label: "Cảnh báo giao trễ chưa có hồ sơ",
            count: newAlerts.length,
            to: queue(
              "res",
              "alert",
              newAlerts.map((row) => row.delayAlertId),
            ),
          },
          {
            label: "Yêu cầu điều chỉnh đơn chờ duyệt",
            count: corrections.length,
            to: queue("rel", "order", corrections),
          },
          {
            label: "Yêu cầu đổi phương thức giao",
            count: pendingRequests.length,
            to: queue("tim", "order", pendingRequests),
          },
          {
            label: "Góp ý cần xem xét",
            count: reviewQueue.length,
            to:
              reviewQueue.length === 1
                ? queue(
                    "cs",
                    "feedback",
                    reviewQueue.map((row) => row.id),
                  )
                : root + "/cs?review=1",
          },
        ];
      case "SUPPORT_STAFF":
        return [
          {
            label: "Hồ sơ đang xử lý",
            count: open.length,
            to: queue(
              "res",
              "ticket",
              open.map((row) => row.id),
            ),
          },
          {
            label: "Phản ánh nhận hàng chờ xác minh",
            count: receiptReviews.length,
            to: queue(
              "res",
              "ticket",
              receiptReviews.map((row) => row.id),
            ),
          },
          {
            label: "Cảnh báo giao trễ chưa có hồ sơ",
            count: newAlerts.length,
            to: queue(
              "res",
              "alert",
              newAlerts.map((row) => row.delayAlertId),
            ),
          },
          {
            label: "Góp ý cần xem xét",
            count: reviewQueue.length,
            to:
              reviewQueue.length === 1
                ? queue(
                    "cs",
                    "feedback",
                    reviewQueue.map((row) => row.id),
                  )
                : root + "/cs?review=1",
          },
        ];
      case "LOGISTICS_PARTNER":
        return [
          {
            label: "Đơn chờ xuất kho",
            count: confirmed.length,
            to: queue(
              "tim",
              "order",
              confirmed.map((row) => row.id),
            ),
          },
          {
            label: "Đơn đang vận chuyển",
            count: inTransit.length,
            to: queue(
              "tim",
              "order",
              inTransit.map((row) => row.id),
            ),
          },
          {
            label: "Đơn có nguy cơ trễ hoặc chậm cập nhật",
            count: atRisk.length,
            to: queue(
              "tim",
              "order",
              atRisk.map((row) => row.id),
            ),
          },
          {
            label: "Yêu cầu đổi phương thức giao",
            count: pendingRequests.length,
            to: queue("tim", "order", pendingRequests),
          },
        ];
      case "CUSTOMER": {
        const data = surveys.data;
        const active = (kind: string) =>
          data?.settings.some((item) => item.kind === kind && item.active);
        const answered = (
          kind: string,
          key: "orderId" | "ticketId",
          id: string,
        ) =>
          data?.responses.some((row) => row.kind === kind && row[key] === id);
        const purchaseSurveys = active("PURCHASE")
          ? (data?.orders ?? []).filter(
              (order) =>
                order.status === "DELIVERED" &&
                !answered("PURCHASE", "orderId", order.id),
            )
          : [];
        const supportSurveys = active("SUPPORT")
          ? (data?.tickets ?? []).filter(
              (ticket) => !answered("SUPPORT", "ticketId", ticket.id),
            )
          : [];
        const pendingSurveys = purchaseSurveys.length + supportSurveys.length;
        const choices = open.filter(
          (row) =>
            row.status === "OPEN" &&
            row.options.some((option) => option.status === "APPROVED"),
        );
        const receipts = (rel.data ?? []).filter(
          (order) => order.status === "DELIVERED" && !order.receipt,
        );
        return [
          {
            label: "Đơn đang giao",
            count: outstanding.length,
            to: queue(
              "tim",
              "order",
              outstanding.map((row) => row.id),
            ),
          },
          {
            label: "Hồ sơ chờ bạn chọn phương án",
            count: choices.length,
            to: queue(
              "res",
              "ticket",
              choices.map((row) => row.id),
            ),
          },
          {
            label: "Đơn chờ xác nhận nhận hàng",
            count: receipts.length,
            to: queue(
              "rel",
              "order",
              receipts.map((row) => row.id),
            ),
          },
          {
            label: "Khảo sát chờ bạn đánh giá",
            count: pendingSurveys,
            to:
              pendingSurveys === 1
                ? purchaseSurveys.length
                  ? queue(
                      "cs",
                      "order",
                      purchaseSurveys.map((row) => row.id),
                    )
                  : queue(
                      "cs",
                      "ticket",
                      supportSurveys.map((row) => row.id),
                    )
                : root + "/cs",
          },
        ];
      }
      case "ADMIN":
        return [
          {
            label: "Hồ sơ hỗ trợ đang mở",
            count: open.length,
            to: queue(
              "res",
              "ticket",
              open.map((row) => row.id),
            ),
            oversight: true,
          },
          {
            label: "Đơn có nguy cơ trễ",
            count: atRisk.length,
            to: queue(
              "tim",
              "order",
              atRisk.map((row) => row.id),
            ),
            oversight: true,
          },
          {
            label: "Góp ý cần xem xét",
            count: reviewQueue.length,
            to:
              reviewQueue.length === 1
                ? queue(
                    "cs",
                    "feedback",
                    reviewQueue.map((row) => row.id),
                  )
                : root + "/cs?review=1",
            oversight: true,
          },
        ];
    }
  }
}

function KpiSummary({ root }: { root: string }) {
  const report = useOperationQuery<{ metrics: KpiMetric[] }>("/kpi/report");
  if (!report.data)
    return report.isError ? (
      <ErrorState
        detail="Không thể tải chỉ tiêu chất lượng."
        retry={() => void report.refetch()}
      />
    ) : (
      <p role="status">Đang tải chỉ tiêu…</p>
    );
  const metrics = report.data.metrics;
  const count = (status: KpiMetric["status"]) =>
    metrics.filter((metric) => metric.status === status).length;
  const attention = metrics.filter((metric) => metric.status === "NOT_MET");
  return (
    <Card className="operation-card">
      <div className="operation-heading">
        <h2>Chỉ tiêu chất lượng</h2>
        <Link to={root + "/kpi"}>Mở báo cáo KPI</Link>
      </div>
      <RefreshWarning queries={[report]} />
      <div className="kpi-summary">
        {(["MET", "NOT_MET", "INSUFFICIENT"] as const).map((status) => (
          <div key={status} className={"kpi-tile kpi-tile-" + status}>
            <strong>{count(status)}</strong>
            <span>{kpiStatuses[status]}</span>
          </div>
        ))}
      </div>
      {attention.length > 0 && (
        <ul className="operation-list">
          {attention.map((metric) => (
            <li key={metric.id} className="kpi-attention">
              <span>
                <strong>{metric.label}</strong>
                <small>{metric.id}</small>
              </span>
              <span>
                {display(metric.value, metric.unit)} / ngưỡng{" "}
                {metric.direction === "min" ? "≥ " : "≤ "}
                {display(metric.target, metric.unit)}
              </span>
              <Status tone={kpiTones[metric.status]}>
                {kpiStatuses[metric.status]}
              </Status>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const role = user?.role ?? "CUSTOMER";
  const portal = portalFor(role);
  const root = "/" + portal;
  const { tasks, queries } = useTasks(role, root);
  const failed = queries.filter((query) => query.isLoadingError);
  if (!user) return null;
  const business = portal === "business";
  return (
    <>
      <PageHeading
        title={business ? "Tổng quan" : "Xin chào, " + user.name}
        description={descriptions[role]}
      />
      <section className="module-section" aria-label="Việc cần xử lý">
        <h2>{business ? "Việc cần xử lý" : "Việc cần bạn phản hồi"}</h2>
        <RefreshWarning queries={queries} />
        {tasks ? (
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskCard key={task.label} task={task} />
            ))}
          </div>
        ) : failed.length ? (
          <ErrorState
            detail="Không thể tải danh sách việc cần xử lý."
            retry={() => {
              for (const query of failed) void query.refetch();
            }}
          />
        ) : (
          <p role="status">Đang tổng hợp…</p>
        )}
      </section>
      {(role === "ADMIN" || role === "MANAGER") && <KpiSummary root={root} />}
      <Orders />
      <section className="module-section">
        <h2>{business ? "Module nghiệp vụ" : "Dịch vụ khách hàng"}</h2>
        <div className="module-grid">
          {modules
            .filter((feature) => seesModule(role, feature))
            .map((feature) => (
              <Link
                key={feature.path}
                to={feature.path}
                className="card module-card"
              >
                {business && (
                  <span className="module-code">{feature.code}</span>
                )}
                <strong>{feature.title}</strong>
                <small>
                  {business ? feature.businessHint : feature.customerHint}
                </small>
              </Link>
            ))}
        </div>
      </section>
    </>
  );
}
