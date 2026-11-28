import { Empty, ErrorState, Loading } from "@/components/State";
import { Input, Select } from "@/components/ui/controls";
import { Card, Status } from "@/components/ui/surfaces";
import { useAuth } from "@/features/auth/auth";
import {
  dateLabel,
  OperationButton,
  OperationForm,
  reviewLabels,
  useOperationQuery,
} from "./operations";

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
type Receipt = { result: keyof typeof receiptLabels; detail: string };
type Order = Details & {
  id: string;
  status: "CONFIRMED" | "IN_TRANSIT" | "DELIVERED";
  product: { sku: string; name: string; seller: { id: string; name: string } };
  verification:
    | (Details & {
        sku: string;
        valid: boolean;
        matches: boolean;
        checkedAt: string;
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
          SKU <strong>{order.product.sku}</strong>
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
          Đã đối chiếu {dateLabel(verification.checkedAt)} · SKU{" "}
          {verification.sku} · Biến thể {verification.variant || "Mặc định"} ·{" "}
          {verification.quantity} sản phẩm · Mã nhận {verification.recipientRef}
        </p>
      )}
      {!verification && <p>Chưa kiểm chứng đơn hàng.</p>}
      {canModify && !customer && (
        <OperationForm
          label="Đối chiếu hàng thực tế"
          submit={(form) => ({
            path: path + "/verify",
            data: { ...fields(form), sku: form.get("sku") },
          })}
        >
          <label>
            SKU thực tế
            <Input name="sku" required maxLength={80} />
          </label>
          <DetailInputs />
        </OperationForm>
      )}
      {canModify && customer && !pending && (
        <OperationForm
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
                {!customer && canModify && request.status === "PENDING" && (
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
        </p>
      )}
      {customer && order.status === "DELIVERED" && !order.receipt && (
        <OperationForm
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
  const customer = user?.role === "CUSTOMER";
  const manager = user?.role === "ADMIN" || user?.role === "MANAGER";
  const orders = useOperationQuery<Order[]>("/rel/orders");
  const sellers = useOperationQuery<Seller[]>("/rel/sellers", manager);
  if (orders.isPending) return <Loading />;
  if (orders.isError)
    return (
      <ErrorState
        detail="Không thể tải thông tin kiểm chứng."
        retry={() => {
          void orders.refetch();
        }}
      />
    );
  return (
    <>
      <h1>Độ tin cậy đơn hàng</h1>
      {manager && (
        <Card className="operation-card">
          <h2>Chất lượng nhà bán</h2>
          {sellers.isPending && <p role="status">Đang tải thống kê…</p>}
          {sellers.isError && (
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
                      ? "Chưa có dữ liệu"
                      : percent.format(seller.errorRate)}
                  </strong>
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {orders.data.length ? (
        orders.data.map((order) => (
          <OrderCard key={order.id} order={order} customer={customer} />
        ))
      ) : (
        <Empty
          title="Chưa có đơn hàng"
          detail="Chỉ hiển thị đơn thuộc phạm vi tài khoản."
        />
      )}
    </>
  );
}
