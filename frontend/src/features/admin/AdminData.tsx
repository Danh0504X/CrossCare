import { useState } from "react";
import { PageHeading } from "@/layouts/PortalChrome";
import { Link } from "react-router-dom";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { Button, DateInput, Input, Select } from "@/components/ui/controls";
import { Card } from "@/components/ui/surfaces";
import {
  OperationForm,
  dateLabel,
  endOfDay,
  methodLabels,
  moneyLabel,
  useOperationQuery,
} from "@/features/service/operations";

type Method = keyof typeof methodLabels;
type Seller = {
  id: string;
  name: string;
  isActive: boolean;
  _count: { products: number };
};
type Product = {
  id: string;
  sku: string;
  name: string;
  isActive: boolean;
  seller: { id: string; name: string; isActive: boolean };
  _count: { orders: number; contents: number };
};
type Customer = {
  id: string;
  user: { id: string; name: string; email: string; isActive: boolean };
  _count: { orders: number };
};
type Staff = {
  id: string;
  name: string;
  email: string;
  role: "SUPPORT_STAFF" | "LOGISTICS_PARTNER";
  isActive: boolean;
  orders: number;
  openOrders: number;
};
type AdminOrder = {
  id: string;
  status: keyof typeof statusLabels;
  createdAt: string;
  totalVnd: number;
  quantity: number;
  variant: string | null;
  recipientRef: string | null;
  deliveryMethod: Method;
  neededBy: string | null;
  estimatedDeliveryAt: string | null;
  committedDeliveryAt: string | null;
  route: string | null;
  supportId: string | null;
  logisticsId: string | null;
  customer: { id: string; user: { name: string; email: string } };
  product: { id: string; sku: string; name: string };
  locked: boolean;
};
type ShippingOptions = Record<
  Method,
  { days: number; feeVnd: number; active: boolean }
>;

const statusLabels = {
  CONFIRMED: "Đã xác nhận",
  IN_TRANSIT: "Đang vận chuyển",
  DELIVERED: "Đã giao",
};
const activeLabel = (active: boolean) =>
  active ? "Đang hoạt động" : "Ngừng hoạt động";
const methods = Object.keys(methodLabels) as Method[];
const sections = [
  ["orders", "Đơn hàng"],
  ["products", "Sản phẩm"],
  ["sellers", "Nhà bán"],
  ["customers", "Khách hàng"],
  ["logistics", "Đối tác vận chuyển"],
  ["shipping", "Phương thức giao nhận"],
  ["demo", "Reset Demo"],
  ["kpi", "Ngưỡng KPI"],
] as const;
type Section = (typeof sections)[number][0];

function Failure({ retry }: { retry: () => void }) {
  return <ErrorState detail="Không thể tải dữ liệu nền." retry={retry} />;
}

function StatusField({ active }: { active: boolean }) {
  return (
    <label>
      Trạng thái
      <Select name="status" defaultValue={active ? "active" : "disabled"}>
        <option value="active">Đang hoạt động</option>
        <option value="disabled">Ngừng hoạt động</option>
      </Select>
    </label>
  );
}

function SellerForm({ seller }: { seller?: Seller }) {
  return (
    <OperationForm
      label={seller ? "Lưu nhà bán" : "Thêm nhà bán"}
      confirm={(form) =>
        seller?.isActive && form.get("status") === "disabled"
          ? {
              action: "Lưu trữ dữ liệu",
              subject: seller.name,
              consequence:
                "Bản ghi chuyển sang ngừng hoạt động và dữ liệu nghiệp vụ đã liên kết được giữ lại.",
            }
          : undefined
      }
      submit={(form) => ({
        path: seller ? `/admin/sellers/${seller.id}` : "/admin/sellers",
        data: {
          name: form.get("name"),
          ...(seller ? { isActive: form.get("status") === "active" } : {}),
        },
      })}
    >
      <label>
        Tên nhà bán
        <Input
          name="name"
          defaultValue={seller?.name}
          maxLength={120}
          required
        />
      </label>
      {seller && <StatusField active={seller.isActive} />}
    </OperationForm>
  );
}

function Sellers() {
  const sellers = useOperationQuery<Seller[]>("/admin/sellers");
  if (sellers.isPending) return <Loading />;
  if (!sellers.data) return <Failure retry={() => void sellers.refetch()} />;
  return (
    <Card className="operation-card">
      <RefreshWarning queries={[sellers]} />
      <h2>Nhà bán</h2>
      <SellerForm />
      <p>
        Nhà bán ngừng hoạt động được giữ cùng sản phẩm và thống kê cũ, nhưng sản
        phẩm của họ không dùng được cho đơn mới.
      </p>
      <ul className="operation-list">
        {sellers.data.map((seller) => (
          <li key={seller.id}>
            <details>
              <summary>
                {seller.name} · {seller._count.products} sản phẩm ·{" "}
                {activeLabel(seller.isActive)}
              </summary>
              <SellerForm key={JSON.stringify(seller)} seller={seller} />
            </details>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ProductForm({
  product,
  sellers,
}: {
  product?: Product;
  sellers: Seller[];
}) {
  const locked = Boolean(product?._count.orders);
  const choices = sellers.filter(
    (seller) => seller.isActive || seller.id === product?.seller.id,
  );
  return (
    <OperationForm
      label={product ? "Lưu sản phẩm" : "Thêm sản phẩm"}
      confirm={(form) =>
        product?.isActive && form.get("status") === "disabled"
          ? {
              action: "Lưu trữ dữ liệu",
              subject: product.name,
              consequence:
                "Bản ghi chuyển sang ngừng hoạt động và dữ liệu nghiệp vụ đã liên kết được giữ lại.",
            }
          : undefined
      }
      submit={(form) => ({
        path: product ? `/admin/products/${product.id}` : "/admin/products",
        data: {
          sku: String(form.get("sku") ?? product?.sku).toUpperCase(),
          name: form.get("name"),
          sellerId: form.get("sellerId") ?? product?.seller.id,
          ...(product ? { isActive: form.get("status") === "active" } : {}),
        },
      })}
    >
      <label>
        Mã sản phẩm
        <Input
          name="sku"
          defaultValue={product?.sku}
          pattern="[A-Za-z0-9][A-Za-z0-9\-]{1,39}"
          title="2–40 ký tự gồm chữ, số và dấu gạch ngang"
          disabled={locked}
          required
        />
      </label>
      <label>
        Tên sản phẩm
        <Input
          name="name"
          defaultValue={product?.name}
          maxLength={120}
          required
        />
      </label>
      <label>
        Nhà bán
        <Select
          name="sellerId"
          defaultValue={product?.seller.id ?? ""}
          disabled={locked}
          required
        >
          <option value="" disabled>
            Chọn nhà bán
          </option>
          {choices.map((seller) => (
            <option key={seller.id} value={seller.id}>
              {seller.name}
            </option>
          ))}
        </Select>
      </label>
      {product && <StatusField active={product.isActive} />}
      {locked && (
        <small>
          Sản phẩm đã có đơn nên giữ nguyên Mã sản phẩm và nhà bán để bảo toàn
          kiểm chứng REL và thống kê nhà bán.
        </small>
      )}
    </OperationForm>
  );
}

function Products() {
  const products = useOperationQuery<Product[]>("/admin/products");
  const sellers = useOperationQuery<Seller[]>("/admin/sellers");
  if (products.isPending || sellers.isPending) return <Loading />;
  if (!products.data || !sellers.data)
    return (
      <Failure
        retry={() => {
          void products.refetch();
          void sellers.refetch();
        }}
      />
    );
  return (
    <Card className="operation-card">
      <h2>Sản phẩm</h2>
      <RefreshWarning queries={[products, sellers]} />
      <ProductForm sellers={sellers.data} />
      <p>
        Sản phẩm ngừng bán vẫn giữ đơn, nội dung TA và lịch sử, nhưng không chọn
        được cho đơn mới.
      </p>
      <ul className="operation-list">
        {products.data.map((product) => (
          <li key={product.id}>
            <details>
              <summary>
                {product.sku} · {product.name} · {product.seller.name} ·{" "}
                {product._count.orders} đơn · {activeLabel(product.isActive)}
              </summary>
              <ProductForm
                key={JSON.stringify(product)}
                product={product}
                sellers={sellers.data}
              />
            </details>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Customers() {
  const customers = useOperationQuery<Customer[]>("/admin/customers");
  if (customers.isPending) return <Loading />;
  if (!customers.data)
    return <Failure retry={() => void customers.refetch()} />;
  return (
    <Card className="operation-card">
      <RefreshWarning queries={[customers]} />
      <h2>Khách hàng</h2>
      <p>
        Hồ sơ khách hàng gắn với tài khoản vai trò Khách hàng. Tạo, sửa và vô
        hiệu hóa trong <Link to="../admin/users">Quản lý tài khoản</Link>; hồ sơ
        có đơn được giữ nguyên.
      </p>
      {customers.data.length ? (
        <ul className="operation-list">
          {customers.data.map((customer) => (
            <li key={customer.id}>
              <strong>{customer.user.name}</strong>
              <span>
                {customer.user.email} · {customer._count.orders} đơn ·{" "}
                {activeLabel(customer.user.isActive)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Chưa có khách hàng" detail="Tạo tài khoản Khách hàng." />
      )}
    </Card>
  );
}

function LogisticsPartners() {
  const staff = useOperationQuery<Staff[]>("/admin/staff");
  if (staff.isPending) return <Loading />;
  if (!staff.data) return <Failure retry={() => void staff.refetch()} />;
  const partners = staff.data.filter(
    (user) => user.role === "LOGISTICS_PARTNER",
  );
  return (
    <Card className="operation-card">
      <RefreshWarning queries={[staff]} />
      <h2>Đối tác vận chuyển</h2>
      <p>
        Mỗi đối tác là một tài khoản vai trò Đối tác vận chuyển. Tạo hoặc vô
        hiệu hóa trong <Link to="../admin/users">Quản lý tài khoản</Link>; phân
        công đơn ở mục Đơn hàng.
      </p>
      {partners.length ? (
        <ul className="operation-list">
          {partners.map((partner) => (
            <li key={partner.id}>
              <strong>{partner.name}</strong>
              <span>
                {partner.email} · {partner.openOrders} đơn đang xử lý /{" "}
                {partner.orders} đơn · {activeLabel(partner.isActive)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty
          title="Chưa có đối tác vận chuyển"
          detail="Tạo tài khoản vai trò Đối tác vận chuyển."
        />
      )}
    </Card>
  );
}

function StaffSelect({
  name,
  label,
  staff,
  current,
}: {
  name: string;
  label: string;
  staff: Staff[];
  current?: string | null;
}) {
  return (
    <label>
      {label}
      <Select name={name} defaultValue={current ?? ""}>
        <option value="">Chưa phân công</option>
        {staff
          .filter((user) => user.isActive || user.id === current)
          .map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
              {user.isActive ? "" : " (đã vô hiệu hóa)"}
            </option>
          ))}
      </Select>
    </label>
  );
}

function OrderForm({
  order,
  products,
  customers,
  staff,
  options,
}: {
  order?: AdminOrder;
  products: Product[];
  customers: Customer[];
  staff: Staff[];
  options: ShippingOptions;
}) {
  const locked = Boolean(order?.locked);
  const productChoices = products.filter(
    (product) =>
      (product.isActive && product.seller.isActive) ||
      product.id === order?.product.id,
  );
  return (
    <OperationForm
      label={order ? "Lưu đơn hàng" : "Tạo đơn hàng"}
      submit={(form) => {
        const value = (name: string) => String(form.get(name) ?? "");
        const fulfillment = {
          productId: locked ? order?.product.id : value("productId"),
          variant: locked ? order?.variant : value("variant"),
          quantity: locked ? order?.quantity : Number(value("quantity")),
          recipientRef: locked ? order?.recipientRef : value("recipientRef"),
          route: locked
            ? order?.route
            : value("route").trim().toUpperCase() || null,
          totalVnd: locked ? order?.totalVnd : Number(value("totalVnd")),
          supportId: value("supportId") || null,
          logisticsId: value("logisticsId") || null,
        };
        return order
          ? { path: `/admin/orders/${order.id}`, data: fulfillment }
          : {
              path: "/admin/orders",
              data: {
                ...fulfillment,
                customerId: value("customerId"),
                deliveryMethod: value("deliveryMethod"),
                ...(value("neededBy")
                  ? {
                      neededBy: new Date(
                        endOfDay(value("neededBy")),
                      ).toISOString(),
                    }
                  : {}),
              },
            };
      }}
    >
      {!order && (
        <label>
          Khách hàng
          <Select name="customerId" defaultValue="" required>
            <option value="" disabled>
              Chọn khách hàng
            </option>
            {customers
              .filter((customer) => customer.user.isActive)
              .map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.user.name} · {customer.user.email}
                </option>
              ))}
          </Select>
        </label>
      )}
      <label>
        Sản phẩm
        <Select
          name="productId"
          defaultValue={order?.product.id ?? ""}
          disabled={locked}
          required
        >
          <option value="" disabled>
            Chọn sản phẩm
          </option>
          {productChoices.map((product) => (
            <option key={product.id} value={product.id}>
              {product.sku} · {product.name}
            </option>
          ))}
        </Select>
      </label>
      <label>
        Biến thể
        <Input
          name="variant"
          defaultValue={order?.variant ?? ""}
          maxLength={80}
          disabled={locked}
          required={!order}
        />
      </label>
      <label>
        Số lượng
        <Input
          name="quantity"
          type="number"
          min={1}
          max={99}
          defaultValue={order?.quantity ?? 1}
          disabled={locked}
          required
        />
      </label>
      <label>
        Mã người nhận
        <Input
          name="recipientRef"
          defaultValue={order?.recipientRef ?? ""}
          maxLength={80}
          disabled={locked}
          required={!order}
        />
      </label>
      <label>
        Tuyến giao (ví dụ CN-HCM)
        <Input
          name="route"
          defaultValue={order?.route ?? ""}
          pattern="[A-Za-z0-9]{2,10}(-[A-Za-z0-9]{2,10}){1,3}"
          title="Mã nơi đi và nơi đến, cách nhau bằng dấu gạch ngang"
          disabled={locked}
          required={!order}
        />
      </label>
      <label>
        Tổng tiền (VND)
        <Input
          name="totalVnd"
          type="number"
          min={0}
          step={1000}
          defaultValue={order?.totalVnd ?? ""}
          disabled={locked}
          required
        />
      </label>
      {!order && (
        <>
          <label>
            Phương thức giao nhận
            <Select name="deliveryMethod" defaultValue="" required>
              <option value="" disabled>
                Chọn phương thức
              </option>
              {methods
                .filter((method) => options[method].active)
                .map((method) => (
                  <option key={method} value={method}>
                    {methodLabels[method]} · {options[method].days} ngày ·{" "}
                    {moneyLabel(options[method].feeVnd)}
                  </option>
                ))}
            </Select>
          </label>
          <label>
            Ngày cần nhận (tùy chọn)
            <DateInput name="neededBy" />
          </label>
        </>
      )}
      <StaffSelect
        name="supportId"
        label="Nhân viên CSKH"
        staff={staff.filter((user) => user.role === "SUPPORT_STAFF")}
        current={order?.supportId}
      />
      <StaffSelect
        name="logisticsId"
        label="Đối tác vận chuyển"
        staff={staff.filter((user) => user.role === "LOGISTICS_PARTNER")}
        current={order?.logisticsId}
      />
      {locked && (
        <small>
          Đơn đã có lịch sử kiểm chứng, hỗ trợ hoặc vận chuyển: chỉ đổi người
          phụ trách. Điều chỉnh thông tin thực hiện qua yêu cầu REL.
        </small>
      )}
    </OperationForm>
  );
}

function Orders() {
  const orders = useOperationQuery<AdminOrder[]>("/admin/orders");
  const products = useOperationQuery<Product[]>("/admin/products");
  const customers = useOperationQuery<Customer[]>("/admin/customers");
  const staff = useOperationQuery<Staff[]>("/admin/staff");
  const options = useOperationQuery<ShippingOptions>("/admin/shipping-options");
  const [search, setSearch] = useState("");
  const queries = [orders, products, customers, staff, options];
  if (queries.some((query) => query.isPending)) return <Loading />;
  if (
    !orders.data ||
    !products.data ||
    !customers.data ||
    !staff.data ||
    !options.data
  )
    return (
      <Failure retry={() => queries.forEach((query) => void query.refetch())} />
    );
  const text = search.trim().toLocaleLowerCase("vi");
  const shown = orders.data.filter((order) =>
    [order.id, order.customer.user.name, order.product.sku].some((value) =>
      value.toLocaleLowerCase("vi").includes(text),
    ),
  );
  const shared = {
    products: products.data,
    customers: customers.data,
    staff: staff.data,
    options: options.data,
  };
  return (
    <>
      <RefreshWarning queries={queries} />
      <Card className="operation-card">
        <h2>Tạo đơn hàng</h2>
        <p>
          Đơn mới bắt đầu ở trạng thái Đã xác nhận với ngày giao dự kiến theo
          phương thức giao nhận. Trạng thái, kiểm chứng và phê duyệt chỉ thay
          đổi qua các module nghiệp vụ.
        </p>
        <OrderForm {...shared} />
      </Card>
      <Card className="operation-card">
        <h2>Danh sách đơn hàng</h2>
        <div className="operation-form">
          <label>
            Tìm theo mã đơn, khách hàng hoặc Mã sản phẩm
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        {shown.length ? (
          <ul className="operation-list">
            {shown.map((order) => (
              <li key={order.id}>
                <details>
                  <summary>
                    {order.id} · {order.customer.user.name} ·{" "}
                    {order.product.sku} · {statusLabels[order.status]} ·{" "}
                    {moneyLabel(order.totalVnd)}
                  </summary>
                  <p>
                    {methodLabels[order.deliveryMethod]} · Tuyến{" "}
                    {order.route ?? "chưa có"} · Tạo{" "}
                    {dateLabel(order.createdAt)} · Giao dự kiến{" "}
                    {dateLabel(order.estimatedDeliveryAt)} · Cam kết ban đầu{" "}
                    {dateLabel(order.committedDeliveryAt)}
                  </p>
                  {order.status === "DELIVERED" ? (
                    <small>
                      Đơn đã giao được giữ nguyên làm lịch sử nghiệp vụ.
                    </small>
                  ) : (
                    <OrderForm
                      key={JSON.stringify(order)}
                      order={order}
                      {...shared}
                    />
                  )}
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <Empty
            title="Không có đơn phù hợp"
            detail="Thử đổi từ khóa tìm kiếm."
          />
        )}
      </Card>
    </>
  );
}

function Shipping() {
  const options = useOperationQuery<ShippingOptions>("/admin/shipping-options");
  if (options.isPending) return <Loading />;
  if (!options.data) return <Failure retry={() => void options.refetch()} />;
  return (
    <Card className="operation-card">
      <RefreshWarning queries={[options]} />
      <h2>Phương thức giao nhận</h2>
      <p>
        Thời gian và phí là cấu hình giả lập. Thay đổi áp dụng cho đơn mới và
        yêu cầu đổi phương thức được duyệt sau đó; ngày giao dự kiến đã lưu được
        giữ nguyên. Phương thức tạm ngừng không nhận yêu cầu mới.
      </p>
      <ul className="operation-list">
        {methods.map((method) => {
          const option = options.data[method];
          return (
            <li key={method}>
              <strong>{methodLabels[method]}</strong>
              <OperationForm
                key={JSON.stringify(option)}
                label="Lưu phương thức"
                submit={(form) => ({
                  path: `/admin/shipping-options/${method}`,
                  data: {
                    days: Number(form.get("days")),
                    feeVnd: Number(form.get("feeVnd")),
                    active: form.get("status") === "active",
                  },
                })}
              >
                <label>
                  Số ngày giao
                  <Input
                    name="days"
                    type="number"
                    min={1}
                    max={30}
                    defaultValue={option.days}
                    required
                  />
                </label>
                <label>
                  Phí (VND)
                  <Input
                    name="feeVnd"
                    type="number"
                    min={0}
                    step={1000}
                    defaultValue={option.feeVnd}
                    required
                  />
                </label>
                <StatusField active={option.active} />
              </OperationForm>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function KpiTargets() {
  return (
    <Card className="operation-card">
      <h2>Ngưỡng KPI</h2>
      <p>
        Danh mục 18 KPI cố định theo đặc tả. Ngưỡng được chỉnh trực tiếp cạnh
        từng chỉ tiêu trong báo cáo để đối chiếu với giá trị hiện tại; KPI chưa
        đặt ngưỡng dùng ngưỡng gợi ý.
      </p>
      <Link to="../kpi">Mở Báo cáo KPI để chỉnh ngưỡng</Link>
    </Card>
  );
}

function DemoReset() {
  const settings = useOperationQuery<{ snapshot: string | null }>(
    "/admin/demo-reset",
  );
  const [database, setDatabase] = useState("");
  return (
    <Card className="operation-card">
      <h2>Tạo bản demo mới</h2>
      <p>
        Khôi phục snapshot sang database riêng. Bản demo hiện tại tiếp tục phục
        vụ cho đến khi quản trị viên chuyển cấu hình backend.
      </p>
      {settings.isPending && <Loading />}
      {settings.isLoadingError && (
        <Failure retry={() => void settings.refetch()} />
      )}
      <RefreshWarning queries={[settings]} />
      {settings.data &&
        (settings.data.snapshot ? (
          <OperationForm
            label="Tạo bản demo từ snapshot"
            submit={() => ({ path: "/admin/demo-reset", data: {} })}
            confirm={() => ({
              action: "Tạo bản demo mới",
              subject: settings.data.snapshot ?? "",
              consequence:
                "Thao tác sao chép snapshot sang database riêng và giữ lại bản đang dùng.",
            })}
            onSuccess={(result) => {
              if (
                result &&
                typeof result === "object" &&
                "database" in result &&
                typeof result.database === "string"
              )
                setDatabase(result.database);
            }}
          >
            <p>
              Snapshot <code>{settings.data.snapshot}</code>
            </p>
          </OperationForm>
        ) : (
          <p>
            Quản trị viên môi trường cần cấu hình DEMO_SNAPSHOT_DB trên backend.
          </p>
        ))}
      {database && (
        <p role="status">
          Đã tạo <code>{database}</code>. Dùng tên này trong MONGO_URL của
          backend rồi khởi động lại để mở bản demo mới.
        </p>
      )}
    </Card>
  );
}

export function AdminData() {
  const [section, setSection] = useState<Section>("orders");
  return (
    <>
      <PageHeading
        title="Dữ liệu nền"
        description="Nhà bán, sản phẩm, đơn hàng, đối tác vận chuyển và phương thức giao nhận. Bản ghi có lịch sử được lưu trữ thay vì xóa."
      />
      <nav className="operation-actions" aria-label="Nhóm dữ liệu nền">
        {sections.map(([id, label]) => (
          <Button
            key={id}
            variant={section === id ? "primary" : "secondary"}
            aria-pressed={section === id}
            onClick={() => setSection(id)}
          >
            {label}
          </Button>
        ))}
      </nav>
      {section === "orders" && <Orders />}
      {section === "products" && <Products />}
      {section === "sellers" && <Sellers />}
      {section === "customers" && <Customers />}
      {section === "logistics" && <LogisticsPartners />}
      {section === "shipping" && <Shipping />}
      {section === "demo" && <DemoReset />}
      {section === "kpi" && <KpiTargets />}
    </>
  );
}
