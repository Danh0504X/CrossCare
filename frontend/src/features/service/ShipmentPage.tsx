import { Link, useSearchParams } from "react-router-dom";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { DateInput, Input, Select } from "@/components/ui/controls";
import { Card, ResponsiveRecords, Status } from "@/components/ui/surfaces";
import { useAuth } from "@/features/auth/auth";
import { PageHeading } from "@/layouts/PortalChrome";
import { ListFilter, useListFilter } from "./ListFilter";
import {
  dateLabel,
  endOfDay,
  methodLabels,
  moneyLabel,
  OperationButton,
  OperationForm,
  reviewLabels,
  type Shipment,
  type Shipments,
  useOperationQuery,
} from "./operations";

const statusLabels = {
  CONFIRMED: "Đã xác nhận",
  IN_TRANSIT: "Đang vận chuyển",
  DELIVERED: "Đã giao",
};

function ShipmentCard({
  order,
  options,
}: {
  order: Shipment;
  options: Shipments["options"];
}) {
  const { user } = useAuth();
  const customer = user?.role === "CUSTOMER";
  const canManage =
    user?.role === "MANAGER" || user?.role === "LOGISTICS_PARTNER";
  const open = order.status !== "DELIVERED";
  const pending = order.deliveryRequests.some(
    (request) => request.status === "PENDING",
  );
  const path = "/tim/shipments/" + order.id;
  const canRequest = customer && open && !pending;
  return (
    <Card className="operation-card">
      <div className="operation-heading">
        <h2>{order.id}</h2>
        <Status tone={open ? "active" : "positive"}>
          {statusLabels[order.status]}
        </Status>
      </div>
      <div className="operation-facts">
        <p>
          Giao dự kiến <strong>{dateLabel(order.estimatedDeliveryAt)}</strong>
        </p>
        {(open || order.neededBy) && (
          <p>
            Cần nhận trước <strong>{dateLabel(order.neededBy)}</strong>
          </p>
        )}
        <p>
          Giao thực tế <strong>{dateLabel(order.deliveredAt)}</strong>
        </p>
        <p>
          Phương thức <strong>{methodLabels[order.deliveryMethod]}</strong>
        </p>
      </div>
      {(order.lateRisk || order.stalled) && (
        <p className="operation-warning">
          {order.lateRisk && "Có nguy cơ trễ. "}
          {order.stalled && "Chưa có cập nhật vận chuyển trong 48 giờ."}
        </p>
      )}
      <section className="operation-section">
        <h3>Hành trình vận chuyển</h3>
        {order.shipmentEvents.length ? (
          <ol className="operation-list">
            {order.shipmentEvents.map((event) => (
              <li key={event.id}>
                <strong>{statusLabels[event.status]}</strong>{" "}
                <small>{dateLabel(event.occurredAt)}</small>
                <p>{event.detail}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p>Chưa ghi nhận mốc vận chuyển.</p>
        )}
      </section>
      {open && (customer || canManage) && (
        <OperationForm
          compact
          label={customer ? "Lưu ngày cần nhận" : "Cập nhật ngày giao dự kiến"}
          submit={(form) => ({
            path: path + (customer ? "/need" : "/eta"),
            data: { date: endOfDay(form.get("date")) },
          })}
        >
          <label>
            {customer ? "Ngày cần nhận" : "Ngày giao dự kiến"}
            <DateInput name="date" required />
          </label>
        </OperationForm>
      )}
      {open && canManage && (
        <OperationForm
          compact
          label="Ghi mốc vận chuyển"
          confirm={(form) =>
            form.get("status") === "DELIVERED"
              ? {
                  action: "Xác nhận giao hàng",
                  subject: order.id,
                  consequence:
                    "Đơn chuyển sang Đã giao và khách hàng có thể được mời đánh giá.",
                }
              : undefined
          }
          submit={(form) => ({
            path: path + "/events",
            data: { status: form.get("status"), detail: form.get("detail") },
          })}
        >
          <label>
            Trạng thái
            <Select name="status" defaultValue={order.status}>
              {order.status === "CONFIRMED" && (
                <option value="CONFIRMED">{statusLabels.CONFIRMED}</option>
              )}
              <option value="IN_TRANSIT">{statusLabels.IN_TRANSIT}</option>
              <option value="DELIVERED">{statusLabels.DELIVERED}</option>
            </Select>
          </label>
          <label>
            Địa điểm hoặc diễn biến
            <Input name="detail" required maxLength={500} />
          </label>
        </OperationForm>
      )}
      {/* Completed orders without requests skip the empty section (ISS-15). */}
      {(order.deliveryRequests.length > 0 || canRequest) && (
        <section className="operation-section">
          <h3>Điều phối giao nhận</h3>
          {order.deliveryRequests.length ? (
            <ul className="operation-list">
              {order.deliveryRequests.map((request) => (
                <li key={request.id}>
                  <strong>{methodLabels[request.method]}</strong> ·{" "}
                  {reviewLabels[request.status]}
                  {canManage && open && request.status === "PENDING" && (
                    <div className="operation-actions">
                      <OperationButton
                        path={"/tim/requests/" + request.id + "/review"}
                        data={{ decision: "APPROVED" }}
                      >
                        Duyệt
                      </OperationButton>
                      <OperationButton
                        path={"/tim/requests/" + request.id + "/review"}
                        data={{ decision: "REJECTED" }}
                      >
                        Từ chối
                      </OperationButton>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>Chưa có yêu cầu đổi phương thức.</p>
          )}
          {canRequest && (
            <OperationForm
              compact
              label="Gửi yêu cầu đổi phương thức"
              submit={(form) => ({
                path: path + "/requests",
                data: { method: form.get("method") },
              })}
            >
              <label>
                Phương thức mới
                <Select name="method" required defaultValue="">
                  <option value="" disabled>
                    Chọn phương thức
                  </option>
                  {(Object.keys(methodLabels) as (keyof typeof methodLabels)[])
                    .filter(
                      (method) =>
                        method !== order.deliveryMethod &&
                        options[method].active,
                    )
                    .map((method) => (
                      <option key={method} value={method}>
                        {methodLabels[method]} · {options[method].days} ngày ·{" "}
                        {moneyLabel(options[method].feeVnd)}
                      </option>
                    ))}
                </Select>
              </label>
            </OperationForm>
          )}
        </section>
      )}
    </Card>
  );
}

export function ShipmentPage() {
  const [params] = useSearchParams();
  const orderId = params.get("order");
  const query = useOperationQuery<Shipments>("/tim/shipments");
  const filter = useListFilter(
    query.data?.orders ?? [],
    (order) => [order.id],
    (order) => order.status,
  );
  if (query.isPending) return <Loading />;
  if (!query.data)
    return (
      <ErrorState
        detail="Không thể tải thông tin vận chuyển."
        retry={() => {
          void query.refetch();
        }}
      />
    );
  const orders = (orderId ? query.data.orders : filter.shown).filter(
    (order) => !orderId || order.id === orderId,
  );
  return (
    <>
      <RefreshWarning queries={[query]} />
      <PageHeading
        title="Vận chuyển và giao nhận"
        description="Hành trình, ngày giao dự kiến (ETA) và yêu cầu đổi phương thức giao của từng đơn."
      />
      <Card className="operation-card">
        <h2>Phương thức giao nhận giả lập</h2>
        <div className="operation-facts">
          {(Object.keys(methodLabels) as (keyof typeof methodLabels)[]).map(
            (method) => (
              <p key={method}>
                <strong>{methodLabels[method]}</strong> ·{" "}
                {query.data.options[method].days} ngày ·{" "}
                {moneyLabel(query.data.options[method].feeVnd)}
                {!query.data.options[method].active && " · Tạm ngừng"}
              </p>
            ),
          )}
        </div>
      </Card>
      {orderId ? (
        <Link to="?">Xem tất cả đơn vận chuyển</Link>
      ) : (
        <ListFilter
          label="Tìm theo mã đơn"
          statuses={statusLabels}
          filter={filter}
          total={query.data.orders.length}
        />
      )}
      {orders.length ? (
        orderId ? (
          orders.map((order) => (
            <ShipmentCard
              key={order.id}
              order={order}
              options={query.data.options}
            />
          ))
        ) : (
          <ResponsiveRecords
            label="Đơn vận chuyển"
            headings={["Đơn vận chuyển", "Trạng thái", "Thao tác"]}
            rows={orders.map((order) => ({
              id: order.id,
              label: order.id,
              status: (
                <Status tone="neutral">{statusLabels[order.status]}</Status>
              ),
              link: (
                <Link
                  to={"?" + new URLSearchParams({ order: order.id })}
                  aria-label={"Mở " + order.id}
                >
                  Mở chi tiết
                </Link>
              ),
            }))}
          >
            {orders.map((order) => (
              <ShipmentCard
                key={order.id}
                order={order}
                options={query.data.options}
              />
            ))}
          </ResponsiveRecords>
        )
      ) : (
        <Empty
          title={
            query.data.orders.length
              ? "Không có đơn phù hợp"
              : "Chưa có đơn vận chuyển"
          }
          detail={
            query.data.orders.length
              ? "Thử đổi từ khóa hoặc trạng thái."
              : "Danh sách sẽ hiển thị đơn thuộc phạm vi tài khoản."
          }
        />
      )}
    </>
  );
}
