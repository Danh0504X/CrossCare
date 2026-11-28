# Handoff · SESSION-003

Phase 3 xây TIM01–02 và RES01–02 với dữ liệu giả lập. Các route vận chuyển, hỗ trợ và thông báo đã hoạt động trên cả hai portal. Giai đoạn hiện tại chờ người dùng nghiệm thu.

- Backend chính ở `backend/src/modules/{tim,res}`, `backend/src/shared/notifications` và migration `20261128000300_tim_res`. Frontend ở `frontend/src/features/service`.
- Chạy `npm run db:generate -w backend`, `npm run db:migrate -w backend`, `npm run build`, `npm run typecheck`, `npm run lint` và `npm test`. Kịch bản demo và tài khoản nằm trong [README](../../README.md).
- Kiểm tra [SESSION-003](sessions/SESSION-003.md) để biết kết quả và [KNOWN_ISSUES](KNOWN_ISSUES.md) để biết các giới hạn. RES lưu bằng chứng dạng văn bản. Phục hồi và điều phối dùng chi phí demo.
- Xác nhận checkpoint bằng Git. Index đang giữ Phase 1, các thay đổi Phase 2/3 chờ review. Giữ quy tắc sở hữu và phân công khi nối REL/SEC. Chuyển Phase 4 sau nghiệm thu Phase 3.
