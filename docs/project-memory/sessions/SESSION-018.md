# SESSION-018 · Bắt đầu Phase 08-C với TIM → CS

Ngày 2026-11-29, Asia/Saigon. HEAD đã xác minh `ae619bb`. Người dùng duyệt bốn mục 08-C và tự stage/commit. [Kế hoạch](../../phase-008/IMPLEMENTATION_PLAN_08C.md)

- TIM ghi lời mời khảo sát sau mua trong transaction giao thành công khi khảo sát đang mở. CS dùng điều kiện `DELIVERED`, quyền theo khách và index phản hồi hiện có. UI mở đúng đơn từ thông báo và hỗ trợ đánh dấu tất cả đã đọc.
- Build, typecheck, lint, Jest 15/15 và release Edge PASSED. Jest kiểm tra gửi lặp, phạm vi thông báo, đánh dấu tất cả và phản hồi trùng. Edge kiểm tra qua trình duyệt từ lời mời đến gửi khảo sát hợp lệ. Release cũng xác minh hai portal, sáu module, 18 KPI và dữ liệu sau restart.
- LINK-07 và NOTI-02 còn mở. Phiên chưa triển khai năm luồng còn lại, phân phối thông báo nội bộ, RES-02 hoặc ADMIN-01. Ghi rõ checkpoint SQLite trong tài liệu lịch sử và cập nhật runbook trình diễn sang MongoDB.
