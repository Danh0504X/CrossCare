import { Link, useSearchParams } from "react-router-dom";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { Input, Select } from "@/components/ui/controls";
import { Card, ResponsiveRecords, Status } from "@/components/ui/surfaces";
import { isOperator, useAuth } from "@/features/auth/auth";
import { PageHeading } from "@/layouts/PortalChrome";
import { ListFilter, useListFilter } from "./ListFilter";
import {
  dateLabel,
  OperationButton,
  OperationForm,
  reviewLabels,
  useOperationQuery,
} from "./operations";

const orderStatusLabels = {
  CONFIRMED: "Đã xác nhận",
  IN_TRANSIT: "Đang vận chuyển",
  DELIVERED: "Đã giao",
};
const receiptLabels = {
  CORRECT: "Nhận đúng",
  WRONG: "Sai hàng",
  MISSING: "Thiếu hàng",
};
const riskLabels = {
  NO_DATA: "Chưa có phản hồi",
  LOW_SAMPLE: "Mẫu còn ít",
  HIGH: "Rủi ro cao",
  WATCH: "Cần theo dõi",
  LOW: "Rủi ro thấp",
};

type Details = { variant: string; quantity: number; recipientRef: string };
type Receipt = {
  reviewedAt?: string | null;
  result: keyof typeof receiptLabels;
  detail: string;
  reviewStatus?: "PENDING" | "VERIFIED" | "DISMISSED" | null;
  ticketId?: string | null;
};
type VerificationCheck = Details & {
  sku: string;
  matches: boolean;
  checkedAt: string;
  differences?: string[];
};
type Order = Details & {
  id: string;
  status: "CONFIRMED" | "IN_TRANSIT" | "DELIVERED";
  product: { sku: string; name: string; seller: { id: string; name: string } };
  verification:
    | (VerificationCheck & {
        valid: boolean;
        alertActive?: boolean;
        alertTicketId?: string | null;
        history?: VerificationCheck[] | null;
      })
    | null;
  corrections: (Details & { id: string; status: keyof typeof reviewLabels })[];
  receipt: Receipt | null;
};
type Seller = {
  id: string;
  name: string;
  delivered: number;
  reported: number;
  correct: number;
  wrong: number;
  missing: number;
  errorRate: number | null;
  risk: keyof typeof riskLabels;
};

function fields(form: FormData) {
  return {
    variant: String(form.get("variant") ?? ""),
    quantity: Number(form.get("quantity")),
    recipientRef: String(form.get("recipientRef") ?? ""),
  };
}

function DetailInputs({ initial }: { initial?: Details }) {
  return (
    <>
      <label>
        Biến thể
        <Input name="variant" maxLength={80} defaultValue={initial?.variant} />
      </label>
      <label>
        Số lượng
        <Input
          name="quantity"
          required
          type="number"
          min={1}
          max={999}
          step={1}
          defaultValue={initial?.quantity}
        />
      </label>
      <label>
        Mã nhận hàng
        <Input
          name="recipientRef"
          required
          maxLength={80}
          defaultValue={initial?.recipientRef}
        />
      </label>
    </>
  );
}

function OrderCard({ order, customer }: { order: Order; customer: boolean }) {
  const { user } = useAuth();
  const operator = isOperator(user?.role);
  const path = "/rel/orders/" + order.id;
  const verification = order.verification;
  const canModify = order.status === "CONFIRMED";
  const pending = order.corrections.some(
    (request) => request.status === "PENDING",
  );
  return (
    <Card className="operation-card">
      <div className="operation-heading">
        <h2>
          {order.id} · {order.product.name}
        </h2>
        {verification && (
          <Status
            tone={
              verification.valid && verification.matches
                ? "positive"
                : "neutral"
            }
          >
            {verification.valid
              ? verification.matches
                ? "Đã khớp"
                : "Có sai lệch"
              : "Cần kiểm chứng lại"}
          </Status>
        )}
      </div>
      <div className="operation-facts">
        <p>
          Mã sản phẩm <strong>{order.product.sku}</strong>
        </p>
        <p>
          Biến thể <strong>{order.variant || "Mặc định"}</strong>
        </p>
        <p>
          Số lượng <strong>{order.quantity}</strong>
        </p>
        <p>
          Mã nhận <strong>{order.recipientRef}</strong>
        </p>
        <p>
          Nhà bán <strong>{order.product.seller.name}</strong>
        </p>
      </div>
      {verification && (
        <p>
          Đã đối chiếu {dateLabel(verification.checkedAt)} · Mã sản phẩm{" "}
          {verification.sku} · Biến thể {verification.variant || "Mặc định"} ·{" "}
          {verification.quantity} sản phẩm · Mã nhận {verification.recipientRef}
        </p>
      )}
      {!verification && <p>Chưa kiểm chứng đơn hàng.</p>}
      {!customer && verification?.history?.length && (
        <details>
          <summary>Lịch sử kiểm chứng</summary>
          <ul className="operation-list">
            {verification.history.map((check, index) => (
              <li key={check.checkedAt + ":" + index}>
                <strong>
                  {dateLabel(check.checkedAt)} ·{" "}
                  {check.matches ? "Đã khớp" : "Có sai lệch"}
                </strong>
                <p>
                  Mã sản phẩm {check.sku} · Biến thể{" "}
                  {check.variant || "Mặc định"} · {check.quantity} sản phẩm · Mã
                  nhận {check.recipientRef}
                </p>
                {!!check.differences?.length && (
                  <p>Sai lệch ở {check.differences.join(", ")}</p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
      {!customer && verification?.alertActive && (
        <section className="operation-section">
          <h3>Cảnh báo sai lệch trước vận chuyển</h3>
          <p>
            {verification.valid
              ? "Kiểm chứng chưa đạt."
              : "Đang chờ kiểm chứng lại."}
          </p>
          {verification.alertTicketId ? (
            <Link
              to={
                "/business/res?ticket=" +
                encodeURIComponent(verification.alertTicketId)
              }
            >
              Mở hồ sơ hỗ trợ
            </Link>
          ) : !operator ? (
            <p>Chưa tạo hồ sơ hỗ trợ</p>
          ) : (
            <OperationButton path={path + "/verification-ticket"}>
              Tạo hồ sơ hỗ trợ từ cảnh báo
            </OperationButton>
          )}
        </section>
      )}
      {canModify && operator && (
        <OperationForm
          compact
          label="Đối chiếu hàng thực tế"
          confirm={() => ({
            action: "Xác nhận kết quả kiểm chứng",
            subject: order.id,
            consequence: "Kết quả đối chiếu được lưu vào lịch sử đơn.",
          })}
          submit={(form) => ({
            path: path + "/verify",
            data: { ...fields(form), sku: form.get("sku") },
          })}
        >
          <label>
            Mã sản phẩm thực tế
            <Input name="sku" required maxLength={80} />
          </label>
          <DetailInputs />
        </OperationForm>
      )}
      {canModify && customer && !pending && (
        <OperationForm
          compact
          key={JSON.stringify([
            order.variant,
            order.quantity,
            order.recipientRef,
          ])}
          label="Yêu cầu điều chỉnh"
          submit={(form) => ({
            path: path + "/corrections",
            data: fields(form),
          })}
        >
          <DetailInputs initial={order} />
        </OperationForm>
      )}
      {order.corrections.length > 0 && (
        <section className="operation-section">
          <h3>Yêu cầu điều chỉnh</h3>
          <ul className="operation-list">
            {order.corrections.map((request) => (
              <li key={request.id}>
                <strong>{reviewLabels[request.status]}</strong>
                <p>
                  {request.variant || "Mặc định"} · {request.quantity} sản phẩm
                  · Mã nhận {request.recipientRef}
                </p>
                {operator && canModify && request.status === "PENDING" && (
                  <div className="operation-actions">
                    <OperationButton
                      path={"/rel/corrections/" + request.id + "/review"}
                      data={{ decision: "APPROVED" }}
                    >
                      Duyệt điều chỉnh
                    </OperationButton>
                    <OperationButton
                      path={"/rel/corrections/" + request.id + "/review"}
                      data={{ decision: "REJECTED" }}
                    >
                      Từ chối điều chỉnh
                    </OperationButton>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {order.receipt && (
        <p>
          <strong>{receiptLabels[order.receipt.result]}</strong>
          {order.receipt.detail && " · " + order.receipt.detail}
          {order.receipt.reviewStatus === "PENDING" && " · Chờ xác minh"}
          {order.receipt.reviewStatus === "VERIFIED" &&
            " · Đã xác minh sai sót"}
          {order.receipt.reviewStatus === "DISMISSED" &&
            " · Báo cáo không được xác nhận"}
          {order.receipt.reviewedAt &&
            " · " + dateLabel(order.receipt.reviewedAt)}
          {order.receipt.ticketId && (
            <>
              {" "}
              ·{" "}
              <Link
                to={
                  (customer ? "/customer" : "/business") +
                  "/res?ticket=" +
                  encodeURIComponent(order.receipt.ticketId)
                }
              >
                Mở hồ sơ hỗ trợ
              </Link>
            </>
          )}
        </p>
      )}
      {customer && order.status === "DELIVERED" && !order.receipt && (
        <OperationForm
          compact
          label="Gửi kết quả nhận hàng"
          submit={(form) => ({
            path: path + "/receipt",
            data: { result: form.get("result"), detail: form.get("detail") },
          })}
        >
          <label>
            Kết quả
            <Select name="result">
              {Object.entries(receiptLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Ghi chú
            <Input name="detail" maxLength={1000} />
          </label>
        </OperationForm>
      )}
    </Card>
  );
}

const percent = new Intl.NumberFormat("vi-VN", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function ReliabilityPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const selected = params.get("order");
  const customer = user?.role === "CUSTOMER";
  const manager = user?.role === "ADMIN" || user?.role === "MANAGER";
  const orders = useOperationQuery<Order[]>("/rel/orders");
  const sellers = useOperationQuery<Seller[]>("/rel/sellers", manager);
  const filter = useListFilter(
    orders.data ?? [],
    (order) => [order.id, order.product.sku, order.product.name],
    (order) => order.status,
  );
  if (orders.isPending) return <Loading />;
  if (!orders.data)
    return (
      <ErrorState
        detail="Không thể tải thông tin kiểm chứng."
        retry={() => {
          void orders.refetch();
        }}
      />
    );
  const visibleOrders = (selected ? orders.data : filter.shown).filter(
    (order) => !selected || order.id === selected,
  );
  return (
    <>
      <RefreshWarning queries={[orders, sellers]} />
      <PageHeading
        title="Độ tin cậy đơn hàng"
        description={
          customer
            ? "Xác nhận đã nhận đúng hàng hoặc báo sai, thiếu để được hỗ trợ."
            : "Kiểm chứng đóng gói trước vận chuyển và xác minh phản ánh nhận hàng."
        }
      />
      {manager && (
        <Card className="operation-card">
          <h2>Chất lượng nhà bán</h2>
          {sellers.isPending && <p role="status">Đang tải thống kê…</p>}
          {sellers.isLoadingError && (
            <ErrorState
              detail="Không thể tải thống kê nhà bán."
              retry={() => {
                void sellers.refetch();
              }}
            />
          )}
          <ul className="operation-list">
            {sellers.data?.map((seller) => (
              <li key={seller.id}>
                <strong>
                  {seller.name} · {riskLabels[seller.risk]}
                </strong>
                <p>
                  Phản hồi {seller.reported}/{seller.delivered} đơn đã giao ·
                  Đúng {seller.correct} · Sai {seller.wrong} · Thiếu{" "}
                  {seller.missing}
                </p>
                <p>
                  Tỷ lệ sai hoặc thiếu trên số phản hồi{" "}
                  <strong>
                    {seller.errorRate === null
                      ? "Chưa đủ dữ liệu"
                      : percent.format(seller.errorRate)}
                  </strong>
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {selected ? (
        <Link to={customer ? "/customer/rel" : "/business/rel"}>
          Xem tất cả đơn
        </Link>
      ) : (
        <ListFilter
          label="Tìm theo mã đơn hoặc sản phẩm"
          statuses={orderStatusLabels}
          filter={filter}
          total={orders.data.length}
        />
      )}
      {visibleOrders.length ? (
        selected ? (
          visibleOrders.map((order) => (
            <OrderCard key={order.id} order={order} customer={customer} />
          ))
        ) : (
          <ResponsiveRecords
            label="Đơn cần kiểm chứng"
            headings={["Đơn cần kiểm chứng", "Trạng thái", "Thao tác"]}
            rows={visibleOrders.map((order) => ({
              id: order.id,
              label: order.id,
              status: (
                <Status tone="neutral">
                  {orderStatusLabels[order.status]}
                </Status>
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
            {visibleOrders.map((order) => (
              <OrderCard key={order.id} order={order} customer={customer} />
            ))}
          </ResponsiveRecords>
        )
      ) : (
        <Empty
          title="Chưa có đơn hàng"
          detail="Chỉ hiển thị đơn thuộc phạm vi tài khoản."
        />
      )}
    </>
  );
}
