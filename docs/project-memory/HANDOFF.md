# Handoff · SESSION-005

Phase 5 đã nối TA01–02 và CS01–02 ở hai portal. Chờ nghiệm thu trước khi làm Phase 6 · KPI & System Integration.

- Backend chính ở `backend/src/modules/{ta,cs}`, migration `20261129000200_ta_cs`. Frontend ở `frontend/src/features/service/{ProductQualityPage,SatisfactionPage}.tsx`.
- Ảnh demo lưu bằng BLOB tối đa 2 MiB. Nội dung và bố cục xuất hiện theo phiên bản được công bố/áp dụng.
- Khảo sát sử dụng 25 mục demo có mã cố định. Phản hồi sau mua/sau hỗ trợ gắn quyền sở hữu. Dùng lại kết quả tổng hợp từ CS khi nối KPI Phase 6.
- Chạy `npm run db:generate -w backend`, `npm run db:migrate -w backend`, `npm run build`, `npm run lint`, `npm test`. [README](../../README.md) có kịch bản demo. [SESSION-005](sessions/SESSION-005.md) ghi giới hạn và kiểm tra.
- Người dùng đã cấp quyền tự tạo commit local mỗi phiên. Đối chiếu [COMMIT_HISTORY](COMMIT_HISTORY.md) với Git trước khi bắt đầu.
