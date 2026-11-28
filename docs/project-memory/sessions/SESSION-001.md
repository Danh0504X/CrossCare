# SESSION-001

## Session Information

- Date: 2026-11-28 (Asia/Saigon).
- Phase: 1 · Project Initialization & Architecture Foundation.
- Session objective: Dựng và kiểm chứng nền tảng hai portal, auth, API và SQLite; tạo Project Memory.
- Starting Git HEAD: Chưa có commit trên main.
- Initial working tree status: Không có staged, modified hoặc untracked; hai thư mục ứng dụng trống.

## Planned Tasks

1. Kiểm tra repo, Node và npm. Thiết lập workspace và cấu hình dùng chung.
2. Xây backend, schema, migration, seed và API auth/orders. Dựng UI từ các primitive dùng chung.
3. Kiểm tra build, lint, DB, phân quyền và trình duyệt. Ghi kết quả, handoff và commit draft.

## Completed Tasks

- TASK 01–02: Xác minh workspace trống và tạo npm workspaces chung lockfile, TypeScript strict, ESLint, Prettier và cấu hình môi trường.
- TASK 03–05: React, Tailwind, routing và TanStack Query; hai portal responsive, khu vực thông báo, menu theo role và trạng thái route nghiệp vụ.
- TASK 06–09: NestJS, Prisma/SQLite, auth và lọc đơn. Swagger, health, migration và seed. UI đọc danh sách thật từ API.
- TASK 10–11: Kiến trúc, yêu cầu, Project Memory và kiểm thử local.

## Modified Files

- Tạo cấu hình và tài liệu gốc: AGENTS.md, README.md, package.json, package-lock.json, eslint.config.mjs, .gitignore, .editorconfig, .prettierignore.
- Tạo `frontend/`: cấu hình Vite/TS, components.json, UI, auth, API client, Orders, layouts và route.
- Tạo `backend/`: cấu hình Nest/TS/Jest/Prisma, schema/migration/seed, script migrate Windows, auth, user, orders, các khung module và test.
- Tạo `docs/`: kiến trúc, yêu cầu, Project Memory và session log. Không sửa hoặc xóa file gốc.

## Architecture Decisions

- npm workspaces một lockfile; Vite cho UI, tsc giữ decorator metadata của Nest. Prisma 7.10.1 dùng better-sqlite3, đường dẫn chuẩn hóa chia sẻ giữa Prisma CLI, runtime và seed.
- Một frontend và một backend. Vai trò do backend trả về; đơn hàng được lọc theo ownership hoặc assignment trong Prisma query. Nhật ký quyết định nằm trong DECISIONS.md.

## Commands Executed

- `git status --short --branch`, `git log -5 --oneline`, `git diff --check`, `git ls-files --others --exclude-standard`, `node -v`, `npm -v`.
- `npm install`, `npm ci`, `npm run db:generate -w backend`, `prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script`, `npm run db:migrate -w backend`, `npm run db:seed -w backend`.
- `npm run format`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, `npm audit --omit=dev`.
- `npm run dev -w frontend -- --port 5180` và chạy NestJS đã build trên 3310. Chạy smoke test Node fetch, SQLite kiểm thử và Playwright/Edge trong thư mục QA được ignore.

## Test Results

| Check                    | Result  | Evidence                                                                                                                                                                                                 |
| ------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cài dependency           | PASSED  | npm install và npm ci với Node 24.12.0, npm 11.6.2                                                                                                                                                       |
| Build, typecheck và lint | PASSED  | Vite bundle, tsc của hai workspace và ESLint                                                                                                                                                             |
| Jest                     | PASSED  | 1 test scrypt, salt khác và kiểm tra mật khẩu đúng/sai                                                                                                                                                   |
| Prisma và SQLite         | PASSED  | Sinh client, migration deploy trên tệp mới, seed hai lần, 5 user/1 customer/1 seller/3 product/3 order, WAL, kiểm tra khóa ngoại và đọc lại sau khi restart                                              |
| API                      | PASSED  | Health và Swagger 200; DTO không hợp lệ 400; sai mật khẩu, JWT sai và request chưa xác thực 401. Current user và phạm vi đơn kiểm tra trên năm role. CORS cho origin kiểm thử                            |
| Edge + API               | PASSED  | Điều hướng hai portal, menu/route sai quyền, dữ liệu đơn từ API, đăng xuất, dialog, 404, mobile 390 px và desktop 1280 px. Dùng intercept riêng để kiểm tra tải, danh sách rỗng và retry sau lỗi kết nối |
| Fixture nhiều khách hàng | NOT_RUN | Seed hiện có một khách hàng demo                                                                                                                                                                         |
| Audit                    | FAILED  | Sau nâng Prisma, audit bỏ dev báo 3 mục high trong chuỗi CLI; xem KNOWN_ISSUES                                                                                                                           |

## Issues Discovered

Registry và tiến trình native ban đầu bị sandbox chặn; kiểm tra đã chạy thành công sau các quyền thực thi cần thiết. Prisma Windows cần mức info khi tạo tệp mới trong môi trường này. Đã sửa lỗi export JWT guard dependencies, BOM của package.json và lint cho file CJS. Advisory dependency còn mở.

## Remaining Tasks

Người dùng review và tự commit. Sau nghiệm thu, bắt đầu CORE-01/02; các mục nghiệp vụ và KPI theo ROADMAP và BACKLOG.

## Scope Deviations

Dùng một danh mục route placeholder thay vì các thư mục feature frontend rỗng. Giữ sáu Nest module ở mức cấu trúc. Backend local biên dịch và chạy lại bằng một lệnh, không có hot reload. Không chuyển Phase và không deploy.

## Proposed Commit Message

`feat(foundation): initialize CrossCare portals and API`. Xem [Commit Draft](../COMMIT_DRAFT.md) cho nội dung đầy đủ.

## Next Session Instructions

Đọc AGENTS.md và Project Memory, xác minh Git checkpoint, dùng README để khởi động. Kiểm tra trạng thái DEP-01 khi nâng dependency. Người dùng quyết định nghiệm thu và chuyển Phase.

## Git Status

- Pending user commit. Nhánh `main` chưa có commit; file tạo mới chưa stage.
