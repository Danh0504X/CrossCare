# SESSION-030 · KPI-02 căn chỉnh định nghĩa KPI

Ngày 2026-11-30, Asia/Saigon. Bắt đầu tại HEAD `0a3ec03`, working tree sạch. Người dùng yêu cầu tiếp tục thực thi; mục ưu tiên kế tiếp là KPI-02 (P0, trước nghiệm thu 08-D).

## Hoàn tất

- Thêm dữ liệu đo ghi tại nguồn: `order.committedDeliveryAt` (ETA đầu tiên, không đổi khi sửa ETA; đơn đã có ETA trước đó giữ null), `order.route` (Admin nhập khi tạo đơn), `order.delayAlertRaisedAt` (lúc TIM → RES phát hiện nguy cơ trễ), `supportTicket.incident` (`DELAY`, `VERIFICATION`, `RECEIPT`).
- Căn chỉnh công thức theo §4 phê duyệt 08-C: RES01 (đơn có nguy cơ trễ được báo chủ động), RES02 (sự cố đủ điều kiện có phương án), RES03 (lượt liên hệ trên hồ sơ đã hoàn tất), REL01/REL02 (đơn có kết quả nhận hàng xác định), REL03 (trung bình mỗi sự cố), TIM01 (ngày cam kết ban đầu, so theo ngày giờ Việt Nam), TIM02 (theo tuyến, báo tuyến lớn nhất kèm chi tiết), CS01 (điểm hài lòng sau hỗ trợ). SEC03/TIM03/TA03 đọc SEC1–SEC4, TIM2, TA1–TA4.
- Ngưỡng tùy chỉnh lưu theo đơn vị cũ (ví dụ CS01 dạng %) bị bỏ qua, báo cáo dùng ngưỡng đề xuất.
- Báo cáo KPI hiển thị chi tiết TIM02 theo tuyến; form đơn ở Dữ liệu nền có trường tuyến và hiển thị cam kết ban đầu.
- Fixture `seed/demo.ts` bổ sung trường đo cho database demo mới. Tài liệu: [đối chiếu KPI](../../requirements/KPI_DEFINITION_ALIGNMENT.md) viết lại thành đặc tả 18 KPI; ACADEMIC_ALIGNMENT, traceability, ADR-035.
- Ổn định test: test tài khoản (SESSION-027) có cuộc đua hợp lệ giữa hai Admin có thể hạ `admin` thành Manager và làm hỏng các test sau; nay khôi phục Admin gốc sau cuộc đua.

## Kiểm tra

| Check | Result | Evidence |
| --- | --- | --- |
| Typecheck, lint, Prettier | PASSED | `npm run typecheck`, `npm run lint`, `prettier --check` |
| Build | PASSED | Frontend bằng PowerShell (KI-011), backend `tsc` |
| Jest | PASSED | 25/25, chạy hai lần liên tiếp. Fixture KPI có đủ mẫu, thiếu mẫu và lịch sử chưa biết; test mới cho cam kết ban đầu và loại sự cố |
| Release Edge | PASSED | Tạo đơn có tuyến từ UI, cam kết bằng ETA sau restart, đủ 18 KPI |
| `git diff --check` | PASSED | |

## Giới hạn và việc chờ

- Quy tắc đo chi tiết do agent chọn theo ủy quyền, chờ người dùng duyệt (danh sách trong tài liệu đối chiếu).
- CS03 chưa căn chỉnh vì bảng hỏi minh họa không có CS1–CS4 (ACAD-01). SEC01–02, TA01–02, CS02 chờ đặc tả gốc.
- Database demo cũ không được ghi lùi: RES01/TIM01/TIM02 N/A cho đến khi có dữ liệu mới hoặc Reset Demo (DEMO-03).

## Git

Commit local theo xác nhận commit của người dùng ở phiên này (ADR-032); commit tại `50caebc`, đã xác minh bằng `git log` và ghi vào [COMMIT_HISTORY](../COMMIT_HISTORY.md). Không push.
