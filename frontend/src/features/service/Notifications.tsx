import { Close } from "@radix-ui/react-dialog";
import { Link } from "react-router-dom";
import { Dialog } from "@/components/ui/surfaces";
import { useAuth } from "@/features/auth/auth";
import { OperationButton, dateLabel, useOperationQuery } from "./operations";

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

export function Notifications() {
  const { user } = useAuth();
  const notices = useOperationQuery<Notice[]>("/notifications");
  const unreadCount = useOperationQuery<{ count: number }>(
    "/notifications/unread-count",
  );
  const unread =
    unreadCount.data?.count ??
    notices.data?.filter((notice) => !notice.readAt).length ??
    0;
  const portalPath = user?.role === "CUSTOMER" ? "/customer" : "/business";
  return (
    <Dialog
      title="Thông báo"
      trigger={unread ? "Thông báo (" + unread + ")" : "Thông báo"}
      description="Cập nhật dịch vụ liên quan đến tài khoản của bạn."
    >
      {notices.isPending && <p role="status">Đang tải thông báo…</p>}
      {notices.isError && <p role="alert">Không thể tải thông báo.</p>}
      {notices.data?.length === 0 && <p>Chưa có thông báo.</p>}
      {unread > 0 && (
        <OperationButton path="/notifications/read-all">
          Đánh dấu tất cả đã đọc
        </OperationButton>
      )}
      {Boolean(notices.data?.length) && (
        <ul className="operation-list notice-list">
          {notices.data?.map((notice) => (
            <li key={notice.id}>
              {notice.orderId && <strong>{notice.orderId} </strong>}
              <small>{dateLabel(notice.createdAt)}</small>
              <p>{notice.text}</p>
              {notice.surveyKind === "PURCHASE" && notice.orderId && (
                <Close asChild>
                  <Link
                    to={
                      "/customer/cs?order=" + encodeURIComponent(notice.orderId)
                    }
                  >
                    Đánh giá đơn hàng
                  </Link>
                </Close>
              )}
              {notice.surveyKind === "SUPPORT" && notice.ticketId && (
                <Close asChild>
                  <Link
                    to={
                      "/customer/cs?ticket=" +
                      encodeURIComponent(notice.ticketId)
                    }
                  >
                    Đánh giá sau hỗ trợ
                  </Link>
                </Close>
              )}
              {notice.delayAlertId && (
                <Close asChild>
                  <Link
                    to={
                      "/business/res?alert=" +
                      encodeURIComponent(notice.delayAlertId)
                    }
                  >
                    Xem cảnh báo hỗ trợ
                  </Link>
                </Close>
              )}
              {notice.relDestination && notice.orderId && (
                <Close asChild>
                  <Link
                    to={
                      notice.relDestination === "VERIFICATION"
                        ? "/business/rel?order=" +
                          encodeURIComponent(notice.orderId)
                        : "/business/tim"
                    }
                  >
                    {notice.relDestination === "VERIFICATION"
                      ? "Mở kiểm chứng đơn"
                      : "Mở vận chuyển"}
                  </Link>
                </Close>
              )}
              {notice.feedbackId && (
                <Close asChild>
                  <Link
                    to={
                      "/business/cs?feedback=" +
                      encodeURIComponent(notice.feedbackId)
                    }
                  >
                    Mở phản hồi cần xem xét
                  </Link>
                </Close>
              )}
              {notice.incidentId && (
                <Close asChild>
                  <Link
                    to={
                      portalPath +
                      "/sec?incident=" +
                      encodeURIComponent(notice.incidentId)
                    }
                  >
                    Mở báo cáo sự cố
                  </Link>
                </Close>
              )}
              {notice.shipmentLink && notice.orderId && (
                <Close asChild>
                  <Link
                    to={
                      portalPath +
                      "/tim?order=" +
                      encodeURIComponent(notice.orderId)
                    }
                  >
                    Mở đơn vận chuyển
                  </Link>
                </Close>
              )}
              {notice.ticketId && (
                <Close asChild>
                  <Link
                    to={
                      (user?.role === "CUSTOMER" ? "/customer" : "/business") +
                      "/res?ticket=" +
                      encodeURIComponent(notice.ticketId)
                    }
                  >
                    Mở hồ sơ hỗ trợ
                  </Link>
                </Close>
              )}
              {!notice.readAt && (
                <OperationButton path={"/notifications/" + notice.id + "/read"}>
                  Đánh dấu đã đọc
                </OperationButton>
              )}
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
