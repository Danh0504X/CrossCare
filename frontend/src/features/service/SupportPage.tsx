import { Link, useSearchParams } from "react-router-dom";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { Input, Select } from "@/components/ui/controls";
import { Card, ResponsiveRecords, Status } from "@/components/ui/surfaces";
import { isOperator, useAuth } from "@/features/auth/auth";
import { PageHeading } from "@/layouts/PortalChrome";
import { ListFilter, useListFilter } from "./ListFilter";
import { AuthenticatedImage } from "./AuthenticatedImage";
import {
  dateLabel,
  moneyLabel,
  OperationButton,
  OperationForm,
  type Shipments,
  useOperationQuery,
} from "./operations";

const ticketLabels = {
  OPEN: "Đang tiếp nhận",
  ACCEPTED: "Đã chọn phương án",
  RESOLVED: "Đã hoàn tất",
};
const optionLabels = {
  PROPOSED: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Bị từ chối",
  ACCEPTED: "Đã chọn",
  DECLINED: "Khách đã từ chối",
};
const kindLabels = {
  RETURN: "Đổi trả",
  RESHIP: "Gửi bổ sung",
  REFUND: "Hoàn tiền",
};
type Assignee = { id: string; name: string };
type DelayAlert = {
  id: string;
  delayAlertId: string;
  delayTicketId: string | null;
  estimatedDeliveryAt: string | null;
  neededBy: string | null;
};
type Ticket = {
  id: string;
  orderId: string;
  subject: string;
  status: keyof typeof ticketLabels;
  assignee: Assignee | null;
  receiptReview: {
    result: "WRONG" | "MISSING";
    reviewStatus: "PENDING" | "VERIFIED" | "DISMISSED";
    reviewedAt?: string | null;
    reviewNote?: string | null;
  } | null;
  messages: {
    id: string;
    text: string;
    evidence: boolean;
    imageMime?: string | null;
    createdAt: string;
    author: { name: string };
  }[];
  options: {
    id: string;
    kind: keyof typeof kindLabels;
    status: keyof typeof optionLabels;
    costVnd: number;
    description: string;
  }[];
};

function TicketCard({
  ticket,
  assignees,
}: {
  ticket: Ticket;
  assignees: Assignee[];
}) {
  const { user } = useAuth();
  const customer = user?.role === "CUSTOMER";
  const manager = user?.role === "MANAGER";
  const operator = isOperator(user?.role);
  const path = "/res/tickets/" + ticket.id;
  const receipt = ticket.receiptReview;
  return (
    <Card className="operation-card">
      <div className="operation-heading">
        <h2>{ticket.subject}</h2>
        <Status tone={ticket.status === "RESOLVED" ? "positive" : "active"}>
          {ticketLabels[ticket.status]}
        </Status>
      </div>
      {customer && ticket.status === "RESOLVED" && (
        <Link to={"/customer/cs?" + new URLSearchParams({ ticket: ticket.id })}>
          Xem đánh giá sau hỗ trợ
        </Link>
      )}
      <p>
        Đơn {ticket.orderId} · Phụ trách{" "}
        {ticket.assignee?.name ?? "Chưa phân công"}
      </p>
      {receipt && (
        <section className="operation-section">
          <h3>Xác minh phản ánh nhận hàng</h3>
          <p>
            {receipt.result === "WRONG" ? "Nhận sai hàng" : "Nhận thiếu hàng"} ·{" "}
            {receipt.reviewStatus === "PENDING"
              ? "Chờ xác minh"
              : receipt.reviewStatus === "VERIFIED"
                ? "Đã xác minh sai sót"
                : "Báo cáo không được xác nhận"}
          </p>
          {receipt.reviewedAt && (
            <p>Thời điểm kết luận {dateLabel(receipt.reviewedAt)}</p>
          )}
          {receipt.reviewNote && <p>{receipt.reviewNote}</p>}
          {operator && receipt.reviewStatus === "PENDING" && (
            <OperationForm
              compact
              label="Lưu kết luận xác minh"
              confirm={() => ({
                action: "Xác nhận kết quả kiểm chứng",
                subject: ticket.id,
                consequence:
                  "Kết luận được ghi nhận cho hồ sơ hỗ trợ và đơn liên quan.",
              })}
              submit={(form) => ({
                path: path + "/receipt-review",
                data: {
                  decision: form.get("decision"),
                  note: form.get("note"),
                },
              })}
            >
              <label>
                Kết luận
                <Select name="decision" defaultValue="" required>
                  <option value="" disabled>
                    Chọn kết luận
                  </option>
                  <option value="VERIFIED">Xác nhận sai sót</option>
                  <option value="DISMISSED">Không xác nhận sai sót</option>
                </Select>
              </label>
              <label>
                Ghi chú xác minh nội bộ
                <Input name="note" maxLength={1000} required />
              </label>
            </OperationForm>
          )}
        </section>
      )}
      {manager && ticket.status !== "RESOLVED" && assignees.length > 0 && (
        <OperationForm
          compact
          label="Phân công"
          submit={(form) => ({
            path: path + "/assignee",
            data: { assigneeId: form.get("assignee") },
          })}
        >
          <label>
            Nhân viên hỗ trợ
            <Select
              name="assignee"
              defaultValue={ticket.assignee?.id ?? ""}
              required
            >
              <option value="" disabled>
                Chọn nhân viên
              </option>
              {assignees.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </Select>
          </label>
        </OperationForm>
      )}
      <section className="operation-section">
        <h3>Trao đổi và bằng chứng</h3>
        <ol className="operation-list">
          {ticket.messages.map((message) => (
            <li key={message.id}>
              <strong>{message.author.name}</strong>{" "}
              <small>
                {dateLabel(message.createdAt)}
                {message.evidence && " · Bằng chứng"}
              </small>
              <p>{message.text}</p>
              {message.imageMime && (
                <AuthenticatedImage
                  path={path + "/messages/" + message.id + "/image"}
                  alt="Ảnh bằng chứng"
                />
              )}
            </li>
          ))}
        </ol>
        {ticket.status !== "RESOLVED" && (customer || operator) && (
          <OperationForm
            compact
            label="Gửi phản hồi"
            submit={(form) => ({
              path: path + "/messages",
              data: { text: form.get("text"), evidence: form.has("evidence") },
            })}
          >
            <label>
              Nội dung hoặc thông tin bằng chứng
              <textarea
                className="control"
                name="text"
                required
                maxLength={2000}
                rows={3}
              />
            </label>
            <label className="operation-check">
              <input name="evidence" type="checkbox" /> Đánh dấu là bằng chứng
            </label>
          </OperationForm>
        )}
        {ticket.status !== "RESOLVED" && (customer || operator) && (
          <OperationForm
            compact
            label="Gửi ảnh bằng chứng"
            submit={(form) => ({ path: path + "/evidence", data: form })}
          >
            <label>
              Ảnh bằng chứng (PNG/JPEG tối đa 2 MiB)
              <Input
                type="file"
                name="image"
                accept="image/png,image/jpeg"
                required
              />
            </label>
            <label>
              Ghi chú ảnh
              <Input name="text" maxLength={2000} />
            </label>
          </OperationForm>
        )}
      </section>
      <section className="operation-section">
        <h3>Phương án phục hồi giả lập</h3>
        {ticket.options.length ? (
          <ul className="operation-list">
            {ticket.options.map((option) => (
              <li key={option.id}>
                <strong>
                  {kindLabels[option.kind]} · {moneyLabel(option.costVnd)}
                </strong>{" "}
                <small>{optionLabels[option.status]}</small>
                <p>{option.description}</p>
                {ticket.status === "OPEN" &&
                  manager &&
                  option.status === "PROPOSED" && (
                    <div className="operation-actions">
                      <OperationButton
                        path={"/res/options/" + option.id + "/review"}
                        confirm={{
                          action: "Phê duyệt phương án phục hồi",
                          subject: ticket.id + " · " + kindLabels[option.kind],
                          consequence:
                            "Khách hàng có thể xem và chọn phương án này.",
                        }}
                        data={{ decision: "APPROVED" }}
                      >
                        Duyệt phương án
                      </OperationButton>
                      <OperationButton
                        path={"/res/options/" + option.id + "/review"}
                        confirm={{
                          action: "Từ chối phương án phục hồi",
                          subject: ticket.id + " · " + kindLabels[option.kind],
                          consequence:
                            "Phương án chuyển sang Bị từ chối và khách hàng không thể chọn.",
                        }}
                        data={{ decision: "REJECTED" }}
                      >
                        Từ chối duyệt
                      </OperationButton>
                    </div>
                  )}
                {ticket.status === "OPEN" &&
                  customer &&
                  option.status === "APPROVED" && (
                    <div className="operation-actions">
                      <OperationButton
                        path={"/res/options/" + option.id + "/choose"}
                        confirm={{
                          action: "Chọn phương án phục hồi",
                          subject: ticket.id + " · " + kindLabels[option.kind],
                          consequence:
                            "Hồ sơ chuyển sang Đã chọn phương án để tiếp tục xử lý.",
                        }}
                        data={{ decision: "ACCEPTED" }}
                      >
                        Chọn phương án
                      </OperationButton>
                      <OperationButton
                        path={"/res/options/" + option.id + "/choose"}
                        confirm={{
                          action: "Từ chối phương án phục hồi",
                          subject: ticket.id + " · " + kindLabels[option.kind],
                          consequence:
                            "Phương án chuyển sang Khách đã từ chối.",
                        }}
                        data={{ decision: "DECLINED" }}
                      >
                        Từ chối phương án
                      </OperationButton>
                    </div>
                  )}
              </li>
            ))}
          </ul>
        ) : (
          <p>Chưa có phương án khả dụng.</p>
        )}
        {operator && ticket.status === "OPEN" && (
          <OperationForm
            compact
            label="Đề xuất phương án"
            submit={(form) => ({
              path: path + "/options",
              data: {
                kind: form.get("kind"),
                costVnd: Number(form.get("cost")),
                description: form.get("description"),
              },
            })}
          >
            <label>
              Loại phương án
              <Select name="kind">
                {Object.entries(kindLabels).map(([kind, label]) => (
                  <option key={kind} value={kind}>
                    {label}
                  </option>
                ))}
              </Select>
            </label>
            <label>
              Chi phí dự kiến (VND)
              <Input
                type="number"
                name="cost"
                min={0}
                max={2000000000}
                step={1}
                required
              />
            </label>
            <label>
              Mô tả phương án
              <Input name="description" required maxLength={1000} />
            </label>
          </OperationForm>
        )}
        {operator && ticket.status === "ACCEPTED" && (
          <OperationButton
            path={path + "/resolve"}
            confirm={{
              action: "Hoàn tất hồ sơ hỗ trợ",
              subject: ticket.id,
              consequence:
                "Hồ sơ chuyển sang Đã hoàn tất. Khách hàng có thể được mời đánh giá.",
            }}
          >
            Hoàn tất xử lý giả lập
          </OperationButton>
        )}
      </section>
    </Card>
  );
}

export function SupportPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const selectedAlert = params.get("alert");
  const selectedTicket = params.get("ticket");
  const customer = user?.role === "CUSTOMER";
  const manager = user?.role === "MANAGER";
  const operator = isOperator(user?.role);
  const tickets = useOperationQuery<Ticket[]>("/res/tickets");
  const filter = useListFilter(
    tickets.data ?? [],
    (ticket) => [ticket.orderId, ticket.subject],
    (ticket) => ticket.status,
  );
  const shipments = useOperationQuery<Shipments>("/tim/shipments");
  const assignees = useOperationQuery<Assignee[]>("/res/assignees", manager);
  const alerts = useOperationQuery<DelayAlert[]>(
    "/res/delay-alerts",
    manager || operator || user?.role === "ADMIN",
  );
  const queries = manager
    ? [tickets, shipments, assignees]
    : [tickets, shipments];
  if (queries.some((query) => query.isPending)) return <Loading />;
  if (queries.some((query) => query.isLoadingError))
    return (
      <ErrorState
        detail="Không thể tải hồ sơ hỗ trợ."
        retry={() => {
          for (const query of queries) if (query.isError) void query.refetch();
        }}
      />
    );
  const orders = shipments.data?.orders ?? [];
  const visibleTickets = (
    selectedTicket ? (tickets.data ?? []) : filter.shown
  ).filter((ticket) => !selectedTicket || ticket.id === selectedTicket);
  const selectOrder = (
    <label>
      Đơn hàng
      <Select name="order" required defaultValue="">
        <option value="" disabled>
          Chọn đơn
        </option>
        {orders.map((order) => (
          <option key={order.id} value={order.id}>
            {order.id}
            {order.lateRisk
              ? " · Nguy cơ trễ"
              : order.stalled
                ? " · Chậm cập nhật"
                : ""}
          </option>
        ))}
      </Select>
    </label>
  );
  return (
    <>
      <RefreshWarning queries={queries} />
      <PageHeading
        title="Hỗ trợ khách hàng"
        description={
          customer
            ? "Gửi yêu cầu hỗ trợ, trao đổi bằng chứng và chọn phương án xử lý."
            : "Tiếp nhận hồ sơ, xác minh bằng chứng và đề xuất phương án phục hồi."
        }
      />
      {!customer &&
        (Boolean(alerts.data?.length) || selectedAlert || alerts.isError) && (
          <Card className="operation-card">
            <h2>Cảnh báo giao trễ</h2>
            {alerts.isPending && <p role="status">Đang tải cảnh báo…</p>}
            <RefreshWarning queries={[alerts]} />
            {alerts.isLoadingError && (
              <ErrorState
                detail="Không thể tải cảnh báo giao trễ."
                retry={() => void alerts.refetch()}
              />
            )}
            {selectedAlert &&
              alerts.data &&
              !alerts.data.some(
                (alert) => alert.delayAlertId === selectedAlert,
              ) && <p>Cảnh báo trong thông báo không còn khả dụng.</p>}
            <ul className="operation-list">
              {alerts.data?.map((alert) => (
                <li key={alert.delayAlertId}>
                  <strong>{alert.id}</strong>
                  {alert.delayAlertId === selectedAlert && (
                    <small> · Cảnh báo từ thông báo</small>
                  )}
                  <p>
                    Giao dự kiến {dateLabel(alert.estimatedDeliveryAt)} · Cần
                    nhận {dateLabel(alert.neededBy)}
                  </p>
                  {alert.delayTicketId ? (
                    <p>Đã tạo hồ sơ hỗ trợ</p>
                  ) : !operator ? (
                    <p>Chưa tạo hồ sơ hỗ trợ</p>
                  ) : (
                    <OperationButton
                      path={
                        "/res/delay-alerts/" + alert.delayAlertId + "/ticket"
                      }
                    >
                      Tạo hồ sơ từ cảnh báo
                    </OperationButton>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}
      {orders.length > 0 && (customer || operator) && (
        <Card className="operation-card">
          <h2>Tạo yêu cầu hỗ trợ</h2>
          <OperationForm
            label="Tạo yêu cầu"
            submit={(form) => ({
              path: "/res/orders/" + form.get("order") + "/tickets",
              data: {
                subject: form.get("subject"),
                text: form.get("text"),
                evidence: form.has("evidence"),
              },
            })}
          >
            {selectOrder}
            <label>
              Tiêu đề
              <Input name="subject" required maxLength={120} />
            </label>
            <label>
              Nội dung
              <textarea
                className="control"
                name="text"
                required
                maxLength={2000}
                rows={3}
              />
            </label>
            <label className="operation-check">
              <input name="evidence" type="checkbox" /> Nội dung có thông tin
              bằng chứng
            </label>
          </OperationForm>
          {operator && (
            <section className="operation-section">
              <h3>Thông báo chủ động</h3>
              <OperationForm
                label="Gửi thông báo"
                submit={(form) => ({
                  path: "/res/orders/" + form.get("order") + "/notice",
                  data: { text: form.get("text") },
                })}
              >
                {selectOrder}
                <label>
                  Nội dung thông báo
                  <Input name="text" required maxLength={2000} />
                </label>
              </OperationForm>
            </section>
          )}
        </Card>
      )}
      {selectedTicket ? (
        <Link to={customer ? "/customer/res" : "/business/res"}>
          Xem tất cả hồ sơ
        </Link>
      ) : (
        Boolean(tickets.data?.length) && (
          <ListFilter
            label="Tìm theo mã đơn hoặc tiêu đề"
            statuses={ticketLabels}
            filter={filter}
            total={tickets.data?.length ?? 0}
          />
        )
      )}
      {visibleTickets?.length ? (
        selectedTicket ? (
          visibleTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              assignees={assignees.data ?? []}
            />
          ))
        ) : (
          <ResponsiveRecords
            label="Hồ sơ hỗ trợ"
            headings={["Hồ sơ hỗ trợ", "Trạng thái", "Thao tác"]}
            rows={visibleTickets.map((ticket) => ({
              id: ticket.id,
              label: ticket.subject,
              status: (
                <Status tone="neutral">{ticketLabels[ticket.status]}</Status>
              ),
              link: (
                <Link
                  to={"?" + new URLSearchParams({ ticket: ticket.id })}
                  aria-label={"Mở " + ticket.id}
                >
                  Mở chi tiết
                </Link>
              ),
            }))}
          >
            {visibleTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                assignees={assignees.data ?? []}
              />
            ))}
          </ResponsiveRecords>
        )
      ) : (
        <Empty
          title={
            selectedTicket ? "Hồ sơ không khả dụng" : "Chưa có yêu cầu hỗ trợ"
          }
          detail="Hồ sơ thuộc phạm vi tài khoản sẽ xuất hiện tại đây."
        />
      )}
    </>
  );
}
