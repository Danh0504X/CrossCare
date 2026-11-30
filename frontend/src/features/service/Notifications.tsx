import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { Button, Select } from "@/components/ui/controls";
import { Card } from "@/components/ui/surfaces";
import { portalFor, useAuth, type Role } from "@/features/auth/auth";
import { PageHeading } from "@/layouts/PortalChrome";
import { modules, seesModule } from "@/routes/modules";
import { OperationButton, useOperationQuery } from "./operations";

type Notice = {
  id: string;
  orderId: string | null;
  surveyKind?: string | null;
  delayAlertId?: string | null;
  relDestination?: "VERIFICATION" | "HANDOFF" | null;
  ticketId?: string | null;
  feedbackId?: string | null;
  incidentId?: string | null;
  shipmentLink?: boolean;
  text: string;
  createdAt: string;
  readAt: string | null;
};

const timestamp = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

function destination(notice: Notice, role: Role) {
  const portal = "/" + portalFor(role);
  const record = (path: string, key: string, id: string, label: string) => {
    const feature = modules.find((entry) => entry.path === path);
    return feature && seesModule(role, feature)
      ? {
          url: portal + "/" + path + "?" + new URLSearchParams({ [key]: id }),
          label,
        }
      : undefined;
  };
  if (role === "CUSTOMER") {
    if (notice.surveyKind === "PURCHASE" && notice.orderId)
      return record("cs", "order", notice.orderId, "Đánh giá đơn hàng");
    if (notice.surveyKind === "SUPPORT" && notice.ticketId)
      return record("cs", "ticket", notice.ticketId, "Đánh giá sau hỗ trợ");
  } else {
    if (notice.delayAlertId)
      return record("res", "alert", notice.delayAlertId, "Xem cảnh báo hỗ trợ");
    if (notice.relDestination && notice.orderId)
      return notice.relDestination === "VERIFICATION"
        ? record("rel", "order", notice.orderId, "Mở kiểm chứng đơn")
        : record("tim", "order", notice.orderId, "Mở vận chuyển");
    if (notice.feedbackId)
      return record(
        "cs",
        "feedback",
        notice.feedbackId,
        "Mở phản hồi cần xem xét",
      );
  }
  if (notice.incidentId)
    return record("sec", "incident", notice.incidentId, "Mở báo cáo sự cố");
  if (notice.shipmentLink && notice.orderId)
    return record("tim", "order", notice.orderId, "Mở đơn vận chuyển");
  if (notice.ticketId)
    return record("res", "ticket", notice.ticketId, "Mở hồ sơ hỗ trợ");
  if (notice.orderId)
    return record("tim", "order", notice.orderId, "Mở đơn vận chuyển");
}

function group(notice: Notice) {
  if (notice.surveyKind || notice.feedbackId) return "Khảo sát và phản hồi";
  if (notice.incidentId) return "An toàn dữ liệu";
  if (notice.relDestination) return "Độ tin cậy";
  if (notice.shipmentLink || notice.delayAlertId) return "Vận chuyển";
  if (notice.ticketId) return "Hỗ trợ";
  if (notice.orderId) return "Vận chuyển";
  return "Dịch vụ";
}

function NoticeList({ items, role }: { items: Notice[]; role: Role }) {
  if (!items.length)
    return (
      <Empty
        title="Chưa có thông báo"
        detail="Thông báo phù hợp sẽ xuất hiện tại đây."
      />
    );
  return (
    <ul className="operation-list notice-list">
      {items.map((notice) => {
        const link = destination(notice, role);
        return (
          <li key={notice.id}>
            <div className="notice-meta">
              <strong>{group(notice)}</strong>
              <small>
                <time dateTime={notice.createdAt}>
                  {timestamp.format(new Date(notice.createdAt))}
                </time>
              </small>
              {!notice.readAt && (
                <small className="notice-unread">Chưa đọc</small>
              )}
            </div>
            <p>
              {notice.orderId && <strong>{notice.orderId} · </strong>}
              {notice.text}
            </p>
            <div className="operation-actions">
              {link && <Link to={link.url}>{link.label}</Link>}
              {!notice.readAt && (
                <OperationButton path={"/notifications/" + notice.id + "/read"}>
                  Đánh dấu đã đọc
                </OperationButton>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function useUnread() {
  return useOperationQuery<{ count: number }>("/notifications/unread-count");
}

export function Notifications() {
  const { user } = useAuth();
  const details = useRef<HTMLDetailsElement>(null);
  const location = useLocation();
  const unread = useUnread();
  const notices = useOperationQuery<Notice[]>("/notifications");
  useEffect(() => {
    if (details.current) details.current.open = false;
  }, [location]);
  if (!user) return null;
  return (
    <details
      ref={details}
      className="notice-dropdown"
      onKeyDown={(event) => {
        if (event.key === "Escape" && details.current?.open) {
          details.current.open = false;
          details.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary
        className="button button-secondary"
        aria-label={
          "Thông báo" +
          (unread.data?.count ? ", " + unread.data.count + " chưa đọc" : "")
        }
      >
        <span className="notice-bell" aria-hidden="true" />
        {Boolean(unread.data?.count) && <span>{unread.data?.count}</span>}
      </summary>
      <Card className="notice-panel">
        <div className="operation-heading">
          <h2>Thông báo gần đây</h2>
          <Link to={"/" + portalFor(user.role) + "/notifications"}>
            Xem tất cả
          </Link>
        </div>
        <RefreshWarning queries={[notices, unread]} />
        {notices.isPending && <Loading />}
        {notices.isLoadingError && (
          <ErrorState
            detail="Không thể tải thông báo."
            retry={() => void notices.refetch()}
          />
        )}
        {Boolean(unread.data?.count) && (
          <OperationButton path="/notifications/read-all">
            Đánh dấu tất cả đã đọc
          </OperationButton>
        )}
        {notices.data && (
          <NoticeList items={notices.data.slice(0, 5)} role={user.role} />
        )}
      </Card>
    </details>
  );
}

export function NotificationCenter() {
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const unread = useUnread();
  const inbox = useOperationQuery<{ items: Notice[]; hasNext: boolean }>(
    "/notifications/inbox?" +
      new URLSearchParams({ page: String(page), filter }),
  );
  return (
    <>
      <PageHeading
        title="Trung tâm thông báo"
        description="Theo dõi cập nhật dịch vụ liên quan đến tài khoản của bạn."
      />
      <Card className="operation-card">
        <div className="operation-actions">
          <label>
            Trạng thái{" "}
            <Select
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">Tất cả</option>
              <option value="unread">Chưa đọc</option>
            </Select>
          </label>
          {Boolean(unread.data?.count) && (
            <OperationButton path="/notifications/read-all">
              Đánh dấu tất cả đã đọc
            </OperationButton>
          )}
        </div>
        <RefreshWarning queries={[inbox, unread]} />
        {inbox.isPending && <Loading />}
        {inbox.isLoadingError && (
          <ErrorState
            detail="Không thể tải thông báo."
            retry={() => void inbox.refetch()}
          />
        )}
        {inbox.data && user && (
          <NoticeList items={inbox.data.items} role={user.role} />
        )}
        <nav className="operation-actions" aria-label="Phân trang thông báo">
          <Button
            variant="secondary"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Trang trước
          </Button>
          <span aria-live="polite">Trang {page}</span>
          <Button
            variant="secondary"
            disabled={!inbox.data?.hasNext}
            onClick={() => setPage(page + 1)}
          >
            Trang sau
          </Button>
        </nav>
      </Card>
    </>
  );
}
