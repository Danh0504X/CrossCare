# Project State

- Persistence dùng MongoDB/Mongoose. Hai portal dùng cùng API. Môi trường phát triển có thể dùng local replica set hoặc Atlas qua `MONGO_URL` với database path. Kết nối Atlas local đã được kiểm tra; Render/Vercel chưa triển khai thật. [Runbook](../operations/DEPLOYMENT.md)
- Root `npm run dev` khởi chạy frontend; backend chạy riêng bằng `npm run dev -w backend`. [SESSION-028](sessions/SESSION-028.md)

- CrossCare hoàn thành bảy phase trong phạm vi nguyên mẫu local. Phase 8 đang thực hiện theo kế hoạch khắc phục người dùng đã duyệt (08-B → 08-E).
- 08-A (SESSION-008) đánh giá toàn hệ thống. 08-B (SESSION-009) hoàn tất phần học thuật: bảng hỏi minh họa có nhãn và phiên bản, câu trả lời lưu theo mã biến, mã KPI `KPI_…` tách khỏi mã biến, KPI không phụ thuộc vị trí câu hỏi. Build, typecheck, lint, Jest 15/15 và test phát hành PASSED. Checkpoint 08-B: `d94711b`.
- Phase 08-C đã triển khai LINK-07, NOTI-02, RES-02 và ADMIN-01 (tài khoản SESSION-027; dữ liệu nền và tách quyền Admin/Manager SESSION-029). KPI-02 PARTIAL (SESSION-030): công thức và dữ liệu đo đã căn chỉnh, chờ người dùng duyệt quy tắc đo; hạn trước nghiệm thu 08-D. [Kế hoạch](../phase-008/IMPLEMENTATION_PLAN_08C.md)
- [Báo cáo Phase 08](../phase-008/PHASE_008_REPORT.md), [Đối chiếu học thuật](../phase-008/ACADEMIC_ALIGNMENT.md), [SESSION-009](sessions/SESSION-009.md) và [COMMIT_HISTORY](COMMIT_HISTORY.md).
