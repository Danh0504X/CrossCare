# Handoff · SESSION-006

Phase 6 kết nối dữ liệu từ sáu module vào báo cáo 18 KPI. Chờ nghiệm thu trước khi làm Phase 7 · Testing, Stabilization & Deployment.

- Backend ở `backend/src/shared/kpi`. Công thức và ngưỡng gợi ý ở `catalog.ts`, tính toán ở `kpi.module.ts`. Hàm tổng hợp CS được dùng chung với màn hình khảo sát.
- Frontend ở `frontend/src/features/service/KpiPage.tsx`. Business chỉ cấp quyền Admin/Manager.
- Migration `20261129000300_kpi` bổ sung trường đo và bảng rà soát/ngưỡng; giữ DB cũ. Chạy `npm run db:generate -w backend` và `npm run db:migrate -w backend` trước khi build.
- [README](../../README.md) có kịch bản demo. [SESSION-006](sessions/SESSION-006.md) ghi kết quả và giới hạn. Phase 7 tiếp tục chuẩn bị dữ liệu trình diễn, hồi quy, phục hồi DB và phương án triển khai theo yêu cầu.
- Đối chiếu [COMMIT_HISTORY](COMMIT_HISTORY.md) với Git. Người dùng cho phép tự commit local từng phiên.
