# Handoff · SESSION-004

Phase 4 đã nối REL01–02 và SEC01–02 giữa hai portal. Chờ nghiệm thu trước khi bắt đầu Phase 5 · TA & CS.

- Xem `backend/src/modules/{rel,sec,tim}`, `frontend/src/features/service/{ReliabilityPage,SecurityPage}.tsx` và migration `20261129000100_rel_sec`.
- Đơn đã xác nhận cần một kiểm chứng khớp đang hiệu lực trước khi logistics ghi mốc vận chuyển. Đơn đang vận chuyển tiếp tục theo luồng hiện tại. Yêu cầu điều chỉnh thay đổi dữ liệu thực hiện, giữ tổng tiền nguồn.
- Chính sách thiết yếu phục vụ thao tác demo. Lựa chọn tùy chọn độc lập theo phiên bản, số liệu tổng hợp chỉ cho admin/manager. Sự cố hiển thị theo quyền người gửi hoặc quản lý.
- Chạy `npm run db:generate -w backend` và `npm run db:migrate -w backend` trước khi build. Kịch bản demo trong [README](../../README.md). Kết quả kiểm thử và giới hạn trong [SESSION-004](sessions/SESSION-004.md).
- Người dùng cho phép tự tạo commit local mỗi phiên. Xác minh Git log và đọc [COMMIT_HISTORY](COMMIT_HISTORY.md) trước khi thực hiện phiên sau.
