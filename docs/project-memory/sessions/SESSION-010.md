# SESSION-010

## Session Information

- Date: 2026-11-29 (Asia/Saigon).
- Phase: 8, yêu cầu bổ sung ngoài thứ tự 08-C: giải thích cấu trúc thư mục gốc, đánh giá khả năng tách triển khai Render/Vercel, seed tài khoản và dữ liệu demo khi chạy dự án.
- Starting Git HEAD: `dfa6c17`, đã xác minh. Working tree sạch, trừ 11 ảnh chưa rõ nguồn gốc.

## Completed Tasks

- Thêm `scripts/setup-demo.mjs` và lệnh gốc `npm run demo:setup`: tạo `backend/.env` khi chưa có (sinh `JWT_SECRET`, `DEMO_PASSWORD`), chạy migration, seed nền và seed trình diễn, in danh sách tài khoản. Không chạy khi `NODE_ENV=production`.
- Seed nền và seed trình diễn cho phép chạy ở production chỉ khi đặt `ALLOW_DEMO_SEED=true`, phục vụ database demo trên dịch vụ lưu trữ.
- Chạy `demo:setup` cho môi trường local của người dùng: tạo `backend/.env`, áp dụng migration lên `backend/prisma/dev.db` (trước đó trống, 0 tài khoản, mới migrate đến Phase 2), seed 5 tài khoản và dữ liệu trình diễn.
- README: hướng dẫn chạy nhanh, bảng cấu trúc thư mục gốc, điều kiện tách backend Render và frontend Vercel.

## Modified Files

`scripts/setup-demo.mjs` (mới), `package.json`, `backend/prisma/seed.ts`, `backend/prisma/demo.ts`, `README.md`, Project Memory. Ngoài Git: `backend/.env` (mới, bỏ qua bởi Git) và `backend/prisma/dev.db`.

## Test Results

| Check                             | Result  | Evidence                                                             |
| --------------------------------- | ------- | -------------------------------------------------------------------- |
| `npm run demo:setup` lần 1        | PASSED  | 7 migration áp dụng, seed nền, "Demo showcase fixture installed"     |
| `npm run demo:setup` lần 2        | PASSED  | "Demo showcase fixture already installed", không tạo trùng           |
| Đăng nhập 5 tài khoản qua API     | PASSED  | Admin/Manager/Customer 5 đơn, Support/Logistics 4 đơn theo phân công |
| Báo cáo KPI                       | PASSED  | 18/18 KPI có giá trị                                                 |
| Lint, typecheck backend, Prettier | PASSED  |                                                                      |
| Triển khai Render/Vercel          | NOT_RUN | Không có tài khoản hoặc dịch vụ đích; chỉ phân tích cấu hình         |

## Issues Discovered

Tách triển khai cần: `frontend/vercel.json` cho định tuyến SPA, ổ đĩa bền vững trên Render cho SQLite, `npm ci --include=dev` khi build, `FRONTEND_ORIGIN` khớp đúng một origin. Ghi KI-013 và BACKLOG DEP-02.

## Next Session Instructions

Người dùng xác nhận commit thay đổi phiên này. Tiếp tục 08-C khi được nghiệm thu.

## Git Status

Chưa commit; chờ xác nhận của người dùng (ADR-032). Xem [COMMIT_DRAFT](../COMMIT_DRAFT.md).
