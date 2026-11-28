# Handoff · SESSION-001

Phase hiện tại là Phase 1, sprint Initialization. Xem [Project State](PROJECT_STATE.md) và [Session Log](sessions/SESSION-001.md) cho trạng thái và kết quả gần nhất. Đã dựng hai app, auth, API đơn hàng, DB và Project Memory. Các route nghiệp vụ có thông báo chưa triển khai.

## File cần mở

- `backend/prisma/schema.prisma`, migration và `seed.ts` để hiểu dữ liệu.
- `backend/src/modules/auth/auth.module.ts` và `orders/orders.module.ts` để hiểu JWT và lọc quyền.
- `frontend/src/routes/AppRoutes.tsx` và `features/orders/Orders.tsx` để hiểu điều hướng và API.
- [README](../../README.md) cho setup. [Known Issues](KNOWN_ISSUES.md) cho giới hạn và audit.

## Tiếp tục

Dùng Node.js 22.12+ hoặc 24, npm 11 và các bước tạo .env từ README. Chạy `npm ci`, `npm run db:generate -w backend`, `npm run db:migrate -w backend`, `npm run db:seed -w backend`. Chạy `npm run dev -w backend` và `npm run dev -w frontend` ở hai terminal. Để kiểm tra, chạy `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`.

Chờ người dùng review và tự commit. Dùng `git log -1` để xác minh trạng thái mới trước khi cập nhật COMMIT_HISTORY. Khi được nghiệm thu mới làm CORE-01 và CORE-02 theo BACKLOG; giữ lọc dữ liệu theo ownership/assignment ở server. Không commit dữ liệu runtime, secrets hoặc artifacts QA.
