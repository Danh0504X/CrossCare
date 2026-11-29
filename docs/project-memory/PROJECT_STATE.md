# Project State

- Persistence dùng MongoDB/Mongoose. Hai portal dùng cùng API. Demo dùng `crosscare_demo` trên replica set local 27018. [SESSION-012](sessions/SESSION-012.md)
- Runbook hiện hành dùng `MONGO_URL`. Atlas và Render chờ cấu hình đích của người dùng. [Runbook](../operations/DEPLOYMENT.md)

- CrossCare hoàn thành bảy phase trong phạm vi nguyên mẫu local. Phase 8 đang thực hiện theo kế hoạch khắc phục người dùng đã duyệt (08-B → 08-E).
- 08-A (SESSION-008) đánh giá toàn hệ thống. 08-B (SESSION-009) hoàn tất phần học thuật: bảng hỏi minh họa có nhãn và phiên bản, câu trả lời lưu theo mã biến, mã KPI `KPI_…` tách khỏi mã biến, KPI không phụ thuộc vị trí câu hỏi. Build, typecheck, lint, Jest 15/15 và test phát hành PASSED. Checkpoint 08-B: `d94711b`.
- Người dùng đã duyệt 08-C. Đã triển khai TIM → CS và TIM → RES. NOTI-02 có thông báo nội bộ cho nguy cơ giao trễ theo người nhận. Tiếp theo là REL → RES và thông báo tương ứng. KPI-02 được thêm ở mức P0, hạn trước nghiệm thu 08-D. [Kế hoạch](../phase-008/IMPLEMENTATION_PLAN_08C.md)
- [Báo cáo Phase 08](../phase-008/PHASE_008_REPORT.md), [Đối chiếu học thuật](../phase-008/ACADEMIC_ALIGNMENT.md), [SESSION-009](sessions/SESSION-009.md) và [COMMIT_HISTORY](COMMIT_HISTORY.md).
