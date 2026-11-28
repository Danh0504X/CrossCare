import { Dialog } from "@/components/ui/surfaces";
import { OperationButton, dateLabel, useOperationQuery } from "./operations";

type Notice = {
  id: string;
  orderId: string;
  text: string;
  createdAt: string;
  readAt: string | null;
};

export function Notifications() {
  const notices = useOperationQuery<Notice[]>("/notifications");
  const unread = notices.data?.filter((notice) => !notice.readAt).length ?? 0;
  return (
    <Dialog
      title="Thông báo"
      trigger={unread ? "Thông báo (" + unread + ")" : "Thông báo"}
      description="Cập nhật dịch vụ cho các đơn hàng của bạn."
    >
      {notices.isPending && <p role="status">Đang tải thông báo…</p>}
      {notices.isError && <p role="alert">Không thể tải thông báo.</p>}
      {notices.data?.length === 0 && <p>Chưa có thông báo.</p>}
      {Boolean(notices.data?.length) && (
        <ul className="operation-list notice-list">
          {notices.data?.map((notice) => (
            <li key={notice.id}>
              <strong>{notice.orderId}</strong>{" "}
              <small>{dateLabel(notice.createdAt)}</small>
              <p>{notice.text}</p>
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
