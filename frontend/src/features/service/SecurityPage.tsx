import { Link, useSearchParams } from "react-router-dom";
import { PageHeading } from "@/layouts/PortalChrome";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { Input, Select } from "@/components/ui/controls";
import { Card, Status } from "@/components/ui/surfaces";
import { useAuth } from "@/features/auth/auth";
import {
  dateLabel,
  OperationButton,
  OperationForm,
  useOperationQuery,
} from "./operations";

const purposes = {
  SERVICE: "Vận hành dịch vụ",
  ANALYTICS: "Đo lường chất lượng",
  UPDATES: "Cập nhật dịch vụ",
};
const incidentLabels = {
  REPORTED: "Đã tiếp nhận",
  INVESTIGATING: "Đang xác minh",
  VERIFIED: "Đã xác minh",
  DISMISSED: "Không xác nhận",
};
type Policy = {
  id: string;
  purpose: keyof typeof purposes;
  version: number;
  title: string;
  description: string;
  optional: boolean;
  allowed?: boolean | null;
  consented?: number;
  declined?: number;
};
type Incident = {
  id: string;
  subject: string;
  description: string;
  status: keyof typeof incidentLabels;
  outcome: string | null;
  createdAt: string;
  reporter?: { name: string };
};

function PolicyCard({
  policies,
  customer,
}: {
  policies: Policy[];
  customer: boolean;
}) {
  const { user } = useAuth();
  const admin = user?.role === "ADMIN";
  return (
    <Card className="operation-card">
      <h2>Chính sách quyền riêng tư</h2>
      <ul className="operation-list">
        {policies.map((policy) => (
          <li key={policy.id}>
            <strong>{policy.title}</strong>
            <small>
              {purposes[policy.purpose]} · Phiên bản {policy.version} ·{" "}
              {policy.optional ? "Tùy chọn" : "Thiết yếu"}
            </small>
            <p>{policy.description}</p>
            {policy.optional &&
              (customer ? (
                <>
                  <p>
                    {policy.allowed === true
                      ? "Đang đồng ý"
                      : policy.allowed === false
                        ? "Đã từ chối"
                        : "Chưa chọn"}
                  </p>
                  <div className="operation-actions">
                    {policy.allowed !== true && (
                      <OperationButton
                        path={"/sec/policies/" + policy.id + "/consent"}
                        data={{ allowed: true }}
                      >
                        Đồng ý
                      </OperationButton>
                    )}
                    {policy.allowed !== false && (
                      <OperationButton
                        path={"/sec/policies/" + policy.id + "/consent"}
                        data={{ allowed: false }}
                      >
                        {policy.allowed ? "Rút lại đồng ý" : "Từ chối"}
                      </OperationButton>
                    )}
                  </div>
                </>
              ) : (
                <p>
                  Đồng ý {policy.consented} · Từ chối {policy.declined}
                </p>
              ))}
          </li>
        ))}
      </ul>
      {admin && (
        <OperationForm
          label="Công bố phiên bản mới"
          submit={(form) => ({
            path: "/sec/policies",
            data: {
              purpose: form.get("purpose"),
              title: form.get("title"),
              description: form.get("description"),
            },
          })}
        >
          <label>
            Mục đích
            <Select name="purpose">
              {Object.entries(purposes).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Tiêu đề chính sách
            <Input name="title" required maxLength={120} />
          </label>
          <label>
            Nội dung chính sách
            <textarea
              className="control"
              name="description"
              required
              maxLength={2000}
              rows={3}
            />
          </label>
        </OperationForm>
      )}
    </Card>
  );
}

function IncidentCard({ incident }: { incident: Incident }) {
  const { user } = useAuth();
  const canUpdate =
    user?.role === "MANAGER" &&
    (incident.status === "REPORTED" || incident.status === "INVESTIGATING");
  return (
    <Card className="operation-card">
      <div className="operation-heading">
        <h2>{incident.subject}</h2>
        <Status tone={incident.status === "VERIFIED" ? "positive" : "neutral"}>
          {incidentLabels[incident.status]}
        </Status>
      </div>
      <small>
        {dateLabel(incident.createdAt)}
        {incident.reporter && " · " + incident.reporter.name}
      </small>
      <p>{incident.description}</p>
      {incident.outcome && (
        <p>
          <strong>Cập nhật xử lý</strong> · {incident.outcome}
        </p>
      )}
      {canUpdate && (
        <OperationForm
          key={incident.status}
          label="Lưu cập nhật"
          submit={(form) => ({
            path: "/sec/incidents/" + incident.id + "/update",
            data: { status: form.get("status"), outcome: form.get("outcome") },
          })}
        >
          <label>
            Trạng thái
            <Select name="status">
              {incident.status === "REPORTED" ? (
                <option value="INVESTIGATING">Bắt đầu xác minh</option>
              ) : (
                <>
                  <option value="VERIFIED">Xác nhận sự cố</option>
                  <option value="DISMISSED">Không xác nhận sự cố</option>
                </>
              )}
            </Select>
          </label>
          <label>
            Cập nhật cho khách hàng
            <Input name="outcome" required maxLength={1000} />
          </label>
        </OperationForm>
      )}
    </Card>
  );
}

export function SecurityPage() {
  const [params] = useSearchParams();
  const incidentId = params.get("incident");
  const { user } = useAuth();
  const customer = user?.role === "CUSTOMER";
  const policies = useOperationQuery<Policy[]>("/sec/policies");
  const incidents = useOperationQuery<Incident[]>("/sec/incidents");
  if (policies.isPending || incidents.isPending) return <Loading />;
  if (!policies.data || !incidents.data)
    return (
      <ErrorState
        detail="Không thể tải thông tin an toàn và riêng tư."
        retry={() => {
          if (policies.isError) void policies.refetch();
          if (incidents.isError) void incidents.refetch();
        }}
      />
    );
  const visibleIncidents = incidents.data.filter(
    (incident) => !incidentId || incident.id === incidentId,
  );
  return (
    <>
      <RefreshWarning queries={[policies, incidents]} />
      <PageHeading
        title="An toàn và riêng tư"
        description={
          customer
            ? "Chọn mục đích được phép sử dụng dữ liệu và báo sự cố an toàn."
            : "Phiên bản chính sách, thống kê đồng ý và xử lý báo cáo sự cố."
        }
      />
      <PolicyCard policies={policies.data} customer={customer} />
      {customer && (
        <Card className="operation-card">
          <h2>Báo cáo sự cố an toàn</h2>
          <OperationForm
            label="Gửi báo cáo"
            submit={(form) => ({
              path: "/sec/incidents",
              data: {
                subject: form.get("subject"),
                description: form.get("description"),
              },
            })}
          >
            <label>
              Tiêu đề sự cố
              <Input name="subject" required maxLength={120} />
            </label>
            <label>
              Mô tả sự cố
              <textarea
                className="control"
                name="description"
                required
                maxLength={2000}
                rows={3}
              />
            </label>
          </OperationForm>
        </Card>
      )}
      {incidentId && <Link to="?">Xem tất cả báo cáo sự cố</Link>}
      {visibleIncidents.length ? (
        visibleIncidents.map((incident) => (
          <IncidentCard key={incident.id} incident={incident} />
        ))
      ) : (
        <Empty
          title="Chưa có báo cáo sự cố"
          detail="Các báo cáo trong phạm vi tài khoản sẽ xuất hiện tại đây."
        />
      )}
    </>
  );
}
