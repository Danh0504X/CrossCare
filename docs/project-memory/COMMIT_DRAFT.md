# Commit Draft

## SESSION-045 · Nhạc nền và âm thanh thao tác

Đã commit `bc30125` · `feat(academy): add 9.6 background music and always-on interaction sounds`.

Phần Project Memory gộp vào commit tài liệu của SESSION-044:

```text
docs(memory): record Academy V2 and music sessions

Log SESSION-043 to SESSION-045, the verified 97123f0 and bc30125
checkpoints and the Academy addendum to the final report.

Refs: SESSION-044, SESSION-045
```

## SESSION-044 · Academy V2

Đã commit `97123f0` · `feat(academy): redesign frontend V2 with 9.6 staged-case parity`.

Phần còn lại cần commit sau khi review:

```text
docs(memory): record Academy V2 session and report addendum

Log SESSION-043 and SESSION-044, the verified 97123f0 checkpoint and the
Academy addendum to the final report.

Refs: SESSION-044
```

## SESSION-040 · Kiểm toán sản phẩm và bộ hồ sơ nghiệm thu

```text
docs(audit): document CrossCare final verification and presentation

Record current functional inventory, permissions and business workflows.
Add role manuals, demonstration material, exports and local QA evidence.
Document hosted and academic verification limits at checkpoint 570e6e8.

Refs: PHASE-08-E, SESSION-040
```

Phạm vi review gồm `docs/final-report/` và Project Memory của phiên. Tài liệu ở working tree để người dùng review.

## SESSION-039 · Chẩn đoán độ trễ đăng nhập

`docs(memory): record login latency diagnosis`

Ghi lại hai request xác thực nối tiếp, số đo scrypt local và điều kiện cần để kiểm chứng độ trễ bản deploy. [Nhật ký](sessions/SESSION-039.md)

## SESSION-038 · Xóa tài khoản và tài khoản demo cố định

```text
feat(admin): delete unused accounts and recreate fixed demo logins

Add DELETE /api/admin/users/:id for accounts without business records.
Recreate the five demo accounts from precomputed hashes on each seed and
show demo emails and passwords on the login screen.

Refs: PHASE-08-E, SESSION-038
```

## SESSION-037 · Tự điền mật khẩu demo

`fix(demo): autofill role passwords and synchronize seed hashes`

## SESSION-036 · Cài đặt workspace trên Vercel

`fix(deploy): configure Vercel workspace installation and build`

## SESSION-035 · Phiên bản Node

`fix(deploy): pin Node 24 for Vercel builds`

Ghim Node 24.x trong manifest và lockfile, cập nhật runbook và nhật ký.

## SESSION-034 · Bàn giao 08-D và 08-E

`feat(crosscare): complete demo admin flow and deployment handoff`

Gồm thay đổi đã nghiệm thu của SESSION-032, snapshot local SESSION-033, Reset Demo dành cho Admin, biểu mẫu ngày và runbook Render/Vercel. Người dùng yêu cầu tạo commit local trong phiên này.

## SESSION-033 · 08-E DEMO-03 local

`feat(demo): restore isolated demo databases from local snapshots`

Phạm vi gồm `scripts/demo-snapshot.mjs`, fixture seed, lệnh npm và tài liệu liên quan SESSION-033. Các thay đổi từ SESSION-032 vẫn đang ở working tree để người dùng review và tự commit. Xem riêng hunk tài liệu của từng phiên.

## SESSION-032 · UX-01 vòng 2

Người dùng review và tự commit.

```text
feat(ui): refine service workflows and add notification inbox

Collapse service forms and confirm consequential actions.
Add a scoped notification inbox, preserve loaded data on refresh errors,
and include business context in customer survey history.

Refs: PHASE-08-D, UX-01, SESSION-032
```

Phạm vi review: mã nguồn frontend/backend, bài kiểm thử Jest/Edge, công cụ chụp giao diện, bằng chứng SESSION-032 và các cập nhật Project Memory, truy vết yêu cầu. [Nhật ký](sessions/SESSION-032.md)

## SESSION-010 · Thiết lập dữ liệu demo

Chưa commit; chờ người dùng xác nhận.

```text
feat(tooling): add one-step demo setup and document split deployment

Add npm run demo:setup to create backend/.env when missing, migrate,
and seed the five demo accounts with the 18-KPI showcase data.
Allow demo seeds in production only with ALLOW_DEMO_SEED=true.
Document the root layout and Render/Vercel deployment requirements.

Refs: PHASE-008, SESSION-010
```

Đường dẫn cần stage: `scripts/setup-demo.mjs`, `package.json`, `backend/prisma/seed.ts`, `backend/prisma/demo.ts`, `README.md`, `docs/project-memory/`. Không stage `backend/.env` (đã được Git bỏ qua) và 11 ảnh chưa rõ nguồn gốc.

[Nhật ký phiên](sessions/SESSION-010.md) · [Lịch sử commit](COMMIT_HISTORY.md)

## SESSION-031 · UX-01 vòng 1

`feat(ui): add role-based overview and refine portal usability`

Tổng quan theo vai trò, khung điều hướng/header, bộ lọc danh sách, bảng KPI gọn, phản hồi thao tác, công cụ chụp giao diện và làm mới trường KPI cho fixture demo. Typecheck, lint, Jest 25/25, release đạt.

## SESSION-030 · KPI-02 căn chỉnh định nghĩa

`feat(kpi): align operational KPI definitions with approved scope`

Thêm dữ liệu đo (cam kết ban đầu, tuyến, thời điểm phát hiện, loại sự cố), đổi công thức 9 KPI vận hành và biến nguồn ba KPI bảng hỏi, cập nhật fixture demo, Jest và release. Typecheck, lint, Jest 25/25 (hai lần) và release đạt. Commit theo xác nhận của người dùng trong phiên.

## SESSION-029 · ADMIN-01 dữ liệu nền và tách quyền

`feat(admin): manage master data and separate admin oversight`

Thêm API/UI Dữ liệu nền cho Admin, collection `shippingOption` cho TIM, tách quyền Admin (cấu hình, giám sát) và Manager (phê duyệt, xử lý), test Jest và bước release Edge. Typecheck, lint, Jest 24/24 và release đạt. Người dùng xác nhận commit trong phiên; SESSION-028 được commit riêng trước tại `f43bec7`.

## SESSION-028 · Khắc phục dev và cấu hình deploy tách

`fix(tooling): restore root dev command and document split deployment`

Thêm root `npm run dev` cho frontend, Vercel SPA fallback, runbook deploy Render/Vercel và cập nhật Project Memory. Sửa URI Atlas local có database path; build frontend/backend và health API Atlas đạt. Hosting thật chưa kiểm thử. Không stage hoặc commit.

## SESSION-011 · Chuyển MongoDB

`feat(database): migrate CrossCare persistence to MongoDB`

Thay persistence bằng Mongoose, giữ hợp đồng API và transaction. Thêm bộ seed MongoDB, trình nhập SQLite chỉ đọc, triển khai replica set local và runbook Atlas. Review riêng phần việc MongoDB và thay đổi đã có trong working tree.

## SESSION-012 · Gỡ công cụ nhập cũ

`chore(database): remove the legacy SQLite importer`

Gỡ trình nhập và lệnh gọi, dọn hướng dẫn hiện hành. Tệp dữ liệu cũ và lịch sử phiên được giữ riêng.

## SESSION-014 · Kiểm tra khởi động backend local

`docs(memory): record local backend startup diagnosis`

Phạm vi commit: SESSION-014. Xác minh MongoDB local và API health sau khi khởi động lại backend.

## SESSION-015 · Chọn tài khoản demo khi đăng nhập

`feat(auth): add demo account picker to login`

Phạm vi commit: màn hình Login và SESSION-015. Build frontend, lint và luồng đăng nhập Customer trên Edge đã đạt.

## SESSION-016 · Tự điền mật khẩu demo

`feat(auth): autofill academic demo credentials`

Seed cập nhật hash trên MongoDB demo local. Xác minh cả năm vai trò, build, lint, typecheck và Jest.

## SESSION-017 · Rà soát yêu cầu và backlog

`docs(phase-008): review requirements coverage and role capabilities`

Phạm vi commit: PROJECT_REQUIREMENTS_REVIEW và SESSION-017. Build, typecheck, lint, Jest 15/15 và release local đạt.

## SESSION-018 · Mời khảo sát sau khi giao hàng

`feat(workflows): invite customers to post-purchase surveys after delivery`

TIM → CS, thông báo và đánh dấu tất cả, kiểm thử Jest/Edge, kế hoạch và tài liệu MongoDB. Người dùng tự stage và commit.

## SESSION-019 · Liên thông TIM đến RES

`feat(workflows): route delivery delay alerts to support`

TIM reevaluates risk on updates and scheduled scans. Notify eligible recipients and convert alerts into a single support ticket. Add KPI-02 and update verification evidence. Jest 16/16, Edge release, build, lint, typecheck passed. SESSION-018 remains in the working tree. Select and review hunks before staging.

## SESSION-020 · Checkpoint Phase 08-C

`feat(workflows): connect delivery with support and surveys`

Gom thay đổi hiện có gồm dọn công cụ SQLite cũ, TIM đến RES và CS, thông báo, KPI-02, tài liệu và ảnh demo. Build, typecheck, lint, Jest 16/16 và release Edge đạt.

## SESSION-021 · Liên thông REL đến RES

`feat(workflows): route order discrepancies and receipt reports to support`

Lưu lịch sử kiểm chứng và cảnh báo, tạo hoặc liên kết ticket nhận sai/thiếu và thông báo đúng phạm vi. Loại báo cáo chưa xác minh khỏi thống kê sai sót. Người dùng tự stage và commit.

## SESSION-022 · Kết luận xác minh RES đến REL

`feat(workflows): record receipt review outcomes from support tickets`

Lưu kết luận theo ticket liên kết, gửi thông báo và kiểm tra phạm vi, chống trùng, KPI và dữ liệu sau restart. Build, lint, typecheck, Jest 18/18 và Edge đạt. SESSION-021 và SESSION-022 cùng đang ở working tree.

## SESSION-023 · Lời mời khảo sát RES đến CS

`feat(workflows): invite customers to surveys after support completion`

Ghi lời mời cùng transaction hoàn tất, mở đúng ticket trong CS, giữ điều kiện và khóa phản hồi. Build, lint, typecheck, Jest 19/19 và Edge đạt. SESSION-021 đến SESSION-023 đang ở working tree.

## SESSION-024 · Đưa phản hồi CS vào diện xem xét

`feat(workflows): route priority service feedback to improvement`

Gắn phản hồi điểm thấp hoặc góp ý đánh dấu với danh sách xem xét và gửi thông báo đúng phạm vi. Giữ điều phối thủ công. Build, lint, typecheck, Jest 19/19 và Edge đạt. SESSION-021 đến SESSION-024 đang ở working tree.

## SESSION-025 · Hoàn thiện thông báo nghiệp vụ

`feat(notifications): complete scoped workflow alerts and unread totals`

Bổ sung các sự kiện RES, TIM, SEC, liên kết đúng hồ sơ và tổng chưa đọc. Build, lint, typecheck, Jest 20/20, Edge đạt. SESSION-021 đến SESSION-025 đang ở working tree.

## SESSION-026 · Ảnh bằng chứng trong ticket

`feat(res): support scoped evidence images in ticket conversations`

Tải và xem PNG/JPEG theo quyền, lưu cùng tin nhắn và thông báo khi thêm ảnh. Build, lint, typecheck, Jest 21/21 và Edge đạt. SESSION-021 đến SESSION-026 ở working tree.

## SESSION-027 · Quản lý tài khoản cho Admin

`feat(admin): add role-scoped account management`

Thêm API và UI Admin-only, bảo toàn tham chiếu và bảo vệ tài khoản Admin đang dùng. Build, lint, typecheck, Jest 22/22 và Edge đạt. SESSION-021 đến SESSION-027 ở working tree.

## SESSION-041 · Academy

`feat(academy): implement static CBEC internship simulator`

Năm phòng, 150 tình huống nguồn, chấm điểm kép, thử thách, kiểm thử Edge và hồ sơ F0–F5. Xem SESSION-041.
SESSION-042 · feat(academy): add staged cases and refine frontend interactions. Xem session log.
