# SESSION-004

## Session Information

- Date: 2026-11-29 (Asia/Saigon).
- Phase: 4 · REL & SEC.
- Session objective: Kiểm chứng đơn, chất lượng nhà bán, quyền riêng tư và sự cố liên thông giữa hai portal. Tạo checkpoint local theo quyền vừa cấp.
- Starting Git HEAD: Chưa có commit.
- Initial working tree status: 76 tệp Phase 1 đã stage, các thay đổi Phase 2/3 ngoài index.

## Planned Tasks

Kiểm tra và commit snapshot Phase 1 rồi Phase 2/3. Thêm migration, backend REL/SEC, điều kiện chuyển trạng thái TIM và hai trang. Chạy migration, HTTP, Edge và cập nhật Project Memory trước checkpoint.

## Completed Tasks

- REL01: Kiểm chứng SKU, biến thể, số lượng và mã nhận. Customer yêu cầu điều chỉnh; người có quyền duyệt, đối chiếu lại và chuyển sang vận chuyển.
- REL02: Xác nhận đúng hoặc báo sai/thiếu sau giao. Thống kê nhà bán, tỷ lệ và phân loại mẫu theo quy tắc.
- SEC01: Phiên bản chính sách theo mục đích, lựa chọn tùy chọn, thu hồi và thống kê tổng hợp.
- SEC02: Customer gửi báo cáo, quản lý xác minh và cập nhật kết quả, khách xem báo cáo của mình.
- Ghi checkpoint nền tảng Phase 1 và checkpoint Phase 2/3 theo snapshot đã kiểm tra.

## Modified Files

Schema và migration REL/SEC, module REL và SEC, điều kiện TIM, test HTTP, hai trang frontend và đăng ký menu/route. Cập nhật README, kiến trúc, quy ước, backlog, roadmap, quyết định, trạng thái và lịch sử commit.

## Architecture Decisions

Mã nhận là tham chiếu đơn mô phỏng. Sửa điều chỉnh thay đổi dữ liệu thực hiện và giữ tổng tiền giao dịch nguồn. Kết quả kiểm chứng hiện hành cần khớp trước khi rời trạng thái xác nhận. Chính sách phiên bản mới bắt đầu với lựa chọn chưa được đặt. Xem DECISIONS.

## Commands Executed

`git status`, `git log`, `git diff --cached --check`, `git commit`, `npm run db:generate -w backend`, `npm run db:migrate -w backend`, `prisma migrate diff`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, `prettier --check .`. Chạy Edge headless qua Playwright với ứng dụng và SQLite riêng trên loopback.

## Test Results

| Check                  | Result  | Evidence                                                                                                  |
| ---------------------- | ------- | --------------------------------------------------------------------------------------------------------- |
| Build, typecheck, lint | PASSED  | Vite và TypeScript hai workspace, ESLint                                                                  |
| Jest                   | PASSED  | 12/12 test, gồm REL/SEC qua HTTP, ownership, vai trò và chuyển trạng thái                                 |
| Migration              | PASSED  | 4 migration trên DB mới; bản sao Phase 3 giữ 5 user và 3 order, 3 chính sách ban đầu và khóa ngoại hợp lệ |
| Schema diff            | PASSED  | Prisma báo No difference detected                                                                         |
| Edge                   | PASSED  | Customer 390 px và manager 1280 px; sửa đơn, đối chiếu, báo thiếu, thống kê, lựa chọn và xác minh sự cố   |
| Audit                  | NOT_RUN | Dependency và lockfile giữ nguyên                                                                         |

## Issues Discovered

Các chỉ số nhà bán phản ánh phạm vi phản hồi demo. Mẫu dưới ba phản hồi được đánh dấu riêng. Chính sách và điều chỉnh tài chính nằm trong phạm vi mô phỏng; advisory từ Phase 1 được tiếp tục theo dõi.

## Remaining Tasks

Nghiệm thu Phase 4. Sau đó triển khai TA/CS theo ROADMAP. Các công thức KPI đầy đủ theo Phase 6.

## Scope Deviations

SEC giới hạn báo cáo ở người gửi và admin/manager. Điều chỉnh đơn dùng mã nhận demo; hệ thống giữ tổng tiền nguồn.

## Proposed Commit Message

`feat(quality): add order verification and privacy workflows`.

## Next Session Instructions

Đọc AGENTS và Project Memory, xác minh Git log. Tiếp tục TA/CS sau nghiệm thu.

## Git Status

Người dùng cho phép tạo commit local theo phiên. Xem [COMMIT_HISTORY](../COMMIT_HISTORY.md) cho hash checkpoint đã được xác minh.
