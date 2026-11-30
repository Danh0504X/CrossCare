import { useQuery } from "@tanstack/react-query";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { Button } from "@/components/ui/controls";
import { Card, Status, Table } from "@/components/ui/surfaces";
import { useAuth } from "@/features/auth/auth";
import { api, ApiError } from "@/services/api";

const statuses = {
  CONFIRMED: { label: "Đã xác nhận", tone: "neutral" },
  IN_TRANSIT: { label: "Đang vận chuyển", tone: "active" },
  DELIVERED: { label: "Đã giao", tone: "positive" },
} as const;

interface Order {
  id: string;
  status: keyof typeof statuses;
  createdAt: string;
  totalVnd: number;
  product: { name: string; seller: { name: string } };
}

const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});
const date = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

export function Orders() {
  const { token, user, setToken } = useAuth();
  const orders = useQuery({
    queryKey: ["orders", user?.id],
    queryFn: ({ signal }) =>
      api<Order[]>("/orders", { signal }, token ?? undefined),
    retry: false,
  });

  if (orders.isPending) return <Loading />;
  if (orders.isError) {
    if (orders.error instanceof ApiError && orders.error.status === 401) {
      return (
        <Card className="state">
          <p>Phiên đăng nhập đã hết hạn.</p>
          <Button onClick={() => setToken(null)}>Đăng nhập lại</Button>
        </Card>
      );
    }
    if (!orders.data)
      return (
        <ErrorState
          detail="Không thể kết nối hoặc đọc danh sách đơn hàng."
          retry={() => {
            void orders.refetch();
          }}
        />
      );
  }
  if (!orders.data?.length)
    return (
      <>
        <RefreshWarning queries={[orders]} />
        <Empty
          title="Chưa có đơn hàng"
          detail="Danh sách chỉ hiển thị đơn trong phạm vi tài khoản."
        />
      </>
    );

  return (
    <Card className="order-card">
      <RefreshWarning queries={[orders]} />
      <div className="card-heading">
        <h2>Đơn hàng</h2>
        <span>{orders.data.length} đơn</span>
      </div>
      <Table aria-label="Danh sách đơn hàng">
        <thead>
          <tr>
            <th scope="col">Mã đơn</th>
            <th scope="col">Sản phẩm</th>
            <th scope="col">Ngày tạo</th>
            <th scope="col">Trạng thái</th>
            <th scope="col">Tổng tiền</th>
          </tr>
        </thead>
        <tbody>
          {orders.data.map((order) => {
            const status = statuses[order.status];
            return (
              <tr key={order.id}>
                <th scope="row">{order.id}</th>
                <td>
                  {order.product.name}
                  <small>{order.product.seller.name}</small>
                </td>
                <td>{date.format(new Date(order.createdAt))}</td>
                <td>
                  <Status tone={status.tone}>{status.label}</Status>
                </td>
                <td>{money.format(order.totalVnd)}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </Card>
  );
}
