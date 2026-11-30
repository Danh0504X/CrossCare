import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { PageHeading } from "@/layouts/PortalChrome";
import { Input, Select } from "@/components/ui/controls";
import { Card, Status } from "@/components/ui/surfaces";
import { useAuth } from "@/features/auth/auth";
import { AuthenticatedImage } from "./AuthenticatedImage";
import {
  OperationButton,
  OperationForm,
  useOperationQuery,
} from "./operations";

const statuses = {
  DRAFT: "Chờ duyệt",
  PUBLISHED: "Đã công bố",
  REJECTED: "Từ chối",
  ARCHIVED: "Lưu trữ",
};
const layouts = { COMPACT: "Gọn", DETAIL: "Chi tiết" };
const issues = {
  NONE: "Không có vấn đề",
  BLURRY: "Ảnh mờ",
  UNCLEAR: "Nội dung khó hiểu",
};
type Product = { id: string; sku: string; name: string };
type Version = {
  id: string;
  name: string;
  layout: keyof typeof layouts;
  active: boolean;
};
type Content = {
  id: string;
  product: Product;
  title: string;
  description: string;
  specifications: string;
  status: keyof typeof statuses;
  width: number;
  height: number;
  mime: string;
  byteLength: number;
  meetsResolution: boolean;
  reviewNote?: string | null;
};
type Feedback = {
  id: string;
  contentId: string;
  versionId: string;
  issue: keyof typeof issues;
  score: number;
  note: string;
};
type Stats = {
  id: string;
  count: number;
  mean: number | null;
  blurry: number;
  unclear: number;
};
type Catalog = {
  products: Product[];
  versions: Version[];
  contents: Content[];
  feedback: Feedback[];
  stats: Stats[];
};

function ProductCard({
  content,
  version,
  feedback,
  customer,
}: {
  content: Content;
  version?: Version;
  feedback: Feedback[];
  customer: boolean;
}) {
  const path = "/ta/contents/" + content.id;
  const { user } = useAuth();
  const received = feedback.filter(
    (row) =>
      row.contentId === content.id &&
      (!customer || row.versionId === version?.id),
  );
  return (
    <Card
      className={
        "operation-card " +
        (customer && version?.layout === "COMPACT" ? "product-compact" : "")
      }
    >
      <div className="operation-heading">
        <h2>{content.title}</h2>
        {!customer && (
          <Status
            tone={content.status === "PUBLISHED" ? "positive" : "neutral"}
          >
            {statuses[content.status]}
          </Status>
        )}
      </div>
      <div className="product-content-detail">
        <AuthenticatedImage
          key={content.id}
          path={"/ta/contents/" + content.id + "/image"}
          alt={content.title}
        />
        <section className="operation-section">
          <p>{content.description}</p>
          <h3>Thông số và kích thước</h3>
          <p className="product-specifications">{content.specifications}</p>
          {!customer && (
            <p>
              Mã sản phẩm {content.product.sku} · {content.mime} ·{" "}
              {content.width} × {content.height} px ·{" "}
              {Math.ceil(content.byteLength / 1024)} KiB ·{" "}
              {content.meetsResolution
                ? "Đạt độ phân giải"
                : "Chưa đạt độ phân giải"}
            </p>
          )}
          {!customer && content.reviewNote && (
            <p>Ghi chú duyệt · {content.reviewNote}</p>
          )}
        </section>
      </div>
      {user?.role === "MANAGER" && content.status === "DRAFT" && (
        <OperationForm
          label="Lưu kết quả duyệt"
          confirm={(form) => ({
            action:
              form.get("decision") === "PUBLISHED"
                ? "Công bố nội dung sản phẩm"
                : "Từ chối nội dung sản phẩm",
            subject: content.product.name,
            consequence:
              "Quyết định công bố hoặc từ chối được ghi nhận cho nội dung này.",
          })}
          submit={(form) => ({
            path: path + "/review",
            data: {
              decision: form.get("decision"),
              note: form.get("note"),
              localizationPassed: form.get("localization") === "pass",
            },
          })}
        >
          <label>
            Kết quả
            <Select
              name="decision"
              defaultValue={content.meetsResolution ? "PUBLISHED" : "REJECTED"}
            >
              {content.meetsResolution && (
                <option value="PUBLISHED">Công bố</option>
              )}
              <option value="REJECTED">Từ chối</option>
            </Select>
          </label>
          <label>
            Bản địa hóa
            <Select name="localization">
              <option value="pass">Đạt</option>
              <option value="fail">Chưa đạt</option>
            </Select>
          </label>
          <label>
            Ghi chú bản địa hóa và hình ảnh
            <Input name="note" required maxLength={500} />
          </label>
        </OperationForm>
      )}
      {received.length > 0 && (
        <ul className="operation-list">
          {received.map((row) => (
            <li key={row.id}>
              <strong>
                {row.score}/5 · {issues[row.issue]}
              </strong>
              {row.note && <p>{row.note}</p>}
            </li>
          ))}
        </ul>
      )}
      {customer && version && (
        <OperationForm
          key={version.id}
          label={
            received.length
              ? "Cập nhật đánh giá hình ảnh"
              : "Gửi đánh giá hình ảnh"
          }
          submit={(form) => ({
            path: path + "/feedback",
            data: {
              versionId: version.id,
              issue: form.get("issue"),
              score: Number(form.get("score")),
              note: form.get("note"),
            },
          })}
        >
          <label>
            Điểm hình ảnh
            <Select
              name="score"
              defaultValue={received[0]?.score ?? ""}
              required
            >
              <option value="" disabled>
                Chọn điểm từ 1 đến 5
              </option>
              {[1, 2, 3, 4, 5].map((score) => (
                <option key={score} value={score}>
                  {score}/5
                </option>
              ))}
            </Select>
          </label>
          <label>
            Vấn đề
            <Select name="issue" defaultValue={received[0]?.issue}>
              {Object.entries(issues).map(([issue, name]) => (
                <option key={issue} value={issue}>
                  {name}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Góp ý về hình ảnh
            <Input
              name="note"
              maxLength={1000}
              defaultValue={received[0]?.note}
            />
          </label>
        </OperationForm>
      )}
    </Card>
  );
}

export function ProductQualityPage() {
  const { user } = useAuth();
  const customer = user?.role === "CUSTOMER";
  const manager = user?.role === "MANAGER";
  const admin = user?.role === "ADMIN";
  const catalog = useOperationQuery<Catalog>("/ta/catalog");
  if (catalog.isPending) return <Loading />;
  if (!catalog.data)
    return (
      <ErrorState
        detail="Không thể tải nội dung sản phẩm."
        retry={() => {
          void catalog.refetch();
        }}
      />
    );
  const { products, contents, versions, stats, feedback } = catalog.data;
  const version = versions.find((item) => item.active);
  return (
    <>
      <RefreshWarning queries={[catalog]} />
      <PageHeading
        title="Thông tin sản phẩm"
        description={
          customer
            ? "Thông tin và hình ảnh sản phẩm bằng tiếng Việt. Bạn có thể góp ý nếu ảnh mờ hoặc nội dung khó hiểu."
            : "Duyệt nội dung tiếng Việt, kiểm tra ảnh và so sánh phản hồi theo phiên bản hiển thị."
        }
      />
      {!customer && (
        <Card className="operation-card">
          <h2>
            {manager ? "Tạo bản nội dung tiếng Việt" : "Phiên bản giao diện"}
          </h2>
          {manager && (
            <OperationForm
              label="Tải ảnh và lưu bản nháp"
              submit={(form) => ({ path: "/ta/contents", data: form })}
            >
              <label>
                Sản phẩm
                <Select name="productId" required defaultValue="">
                  <option value="" disabled>
                    Chọn sản phẩm
                  </option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.sku} · {product.name}
                    </option>
                  ))}
                </Select>
              </label>
              <label>
                Tiêu đề tiếng Việt
                <Input name="title" maxLength={120} required />
              </label>
              <label>
                Mô tả tiếng Việt
                <textarea
                  className="control"
                  name="description"
                  maxLength={2000}
                  required
                />
              </label>
              <label>
                Thông số, bảng kích thước hoặc hướng dẫn
                <textarea
                  className="control"
                  name="specifications"
                  maxLength={2500}
                  required
                />
              </label>
              <label>
                Ảnh PNG hoặc JPEG, tối đa 2 MiB
                <Input
                  name="image"
                  type="file"
                  accept="image/png,image/jpeg"
                  required
                />
              </label>
            </OperationForm>
          )}
          <section className="operation-section">
            <h3>Phiên bản giao diện</h3>
            {!admin && (
              <small>Quản trị viên tạo và áp dụng phiên bản giao diện.</small>
            )}
            {admin && (
              <OperationForm
                label="Tạo phiên bản"
                submit={(form) => ({
                  path: "/ta/versions",
                  data: { name: form.get("name"), layout: form.get("layout") },
                })}
              >
                <label>
                  Tên phiên bản
                  <Input name="name" maxLength={80} required />
                </label>
                <label>
                  Bố cục
                  <Select name="layout">
                    <option value="DETAIL">Chi tiết</option>
                    <option value="COMPACT">Gọn</option>
                  </Select>
                </label>
              </OperationForm>
            )}
            <ul className="operation-list">
              {versions.map((item) => {
                const numbers = stats.find((row) => row.id === item.id);
                return (
                  <li key={item.id}>
                    <strong>
                      {item.name} · {layouts[item.layout]}
                      {item.active && " · Đang dùng"}
                    </strong>
                    <p>
                      {numbers?.count ?? 0} phản hồi · Điểm{" "}
                      {numbers?.mean?.toFixed(2) ?? "Chưa đủ dữ liệu"} · Ảnh mờ{" "}
                      {numbers?.blurry ?? 0} · Khó hiểu {numbers?.unclear ?? 0}
                    </p>
                    {admin && !item.active && (
                      <OperationButton
                        path={"/ta/versions/" + item.id + "/activate"}
                      >
                        Áp dụng phiên bản
                      </OperationButton>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </Card>
      )}
      {contents.length ? (
        contents.map((content) => (
          <ProductCard
            key={content.id}
            content={content}
            customer={customer}
            version={version}
            feedback={feedback}
          />
        ))
      ) : (
        <Empty
          title="Chưa có nội dung sản phẩm"
          detail={
            customer
              ? "Nội dung xuất hiện sau khi được duyệt."
              : "Tạo bản nháp và duyệt để công bố."
          }
        />
      )}
    </>
  );
}
