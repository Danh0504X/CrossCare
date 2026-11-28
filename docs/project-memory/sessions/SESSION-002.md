# SESSION-002

## Session Information

- Date: 2026-11-28 (Asia/Saigon).
- Phase: 2 · Core Data & Authentication.
- Session objective: Thực hiện CORE-01 và CORE-02 sau khi người dùng xác nhận tiếp tục.
- Starting Git HEAD: Nhánh `main` chưa có commit.
- Initial working tree status: 76 tệp Phase 1 chưa stage.

## Planned Tasks

Đọc Project Memory, xác minh Git, thêm migration tương thích và mở rộng UsersService và OrdersService. Kiểm tra trên DB mới, bản sao DB Phase 1 và hai khách hàng khác nhau. Cập nhật README và bàn giao.

## Completed Tasks

- CORE-01: Vô hiệu hóa chặn đăng nhập và request sử dụng JWT trong thời gian tài khoản bị vô hiệu hóa. Kiểm thử ownership giữa hai khách hàng và assignment của các vai trò nội bộ.
- CORE-02: Thêm ETA và ngày giao thực tế cho API. Seed mẫu điền mốc cho đơn mới, giữ dữ liệu đã tạo.

## Modified Files

- Schema, migration, seed, UsersService, OrdersService.
- `backend/test/core-data.test.cjs`, script Jest, ESLint.
- README, kiến trúc, trạng thái, roadmap, backlog, quyết định, giới hạn, changelog, handoff và commit draft. Thêm session này.

## Architecture Decisions

Dùng `isActive` mặc định true, kiểm tra lại theo request. ETA và actual delivery là trường nullable và được trả theo ISO 8601. Migration chỉ thêm cột. Dùng fixture riêng để giữ năm tài khoản mặc định trong demo.

## Commands Executed

`git status --short --branch`, `git log -1`, `git diff --check`, `npm run db:generate -w backend`, `npm run db:migrate -w backend`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, `prettier --check .`.

## Test Results

| Check                                     | Result  | Evidence                                                                              |
| ----------------------------------------- | ------- | ------------------------------------------------------------------------------------- |
| Prisma generation, build, typecheck, lint | PASSED  | Prisma Client sinh thành công, cả hai workspace biên dịch                             |
| DB mới                                    | PASSED  | Jest chạy cả hai migration và seed hai lần trên SQLite tạm                            |
| Nâng cấp DB Phase 1                       | PASSED  | Bản sao còn 5 tài khoản hoạt động, 3 đơn và khóa ngoại hợp lệ; ngày chưa biết là null |
| Jest                                      | PASSED  | 8 test trên 2 suite, gồm 7 test HTTP                                                  |
| Edge                                      | NOT_RUN | Phiên này kiểm tra API và build, không chạy lại trình duyệt                           |
| npm audit                                 | NOT_RUN | Dependency và lockfile không đổi; advisory Phase 1 còn được theo dõi                  |

## Issues Discovered

Lần chạy Jest đầu chưa truyền môi trường tạm xuống tiến trình con nên tạo tệp mặc định `backend/prisma/dev.db`. Tệp bị Git ignore, đã xác minh không có tài khoản hoặc đơn hàng và giữ tại chỗ. Test đã sửa để truyền môi trường tường minh cho migration và seed. Prisma dùng dynamic import, vì vậy Jest chạy với Node VM modules.

## Remaining Tasks

Người dùng review và tạo checkpoint. Phase 3 bắt đầu sau nghiệm thu Phase 2. Theo dõi dependency advisory trong DEP-01.

## Scope Deviations

Không có màn hình quản trị tài khoản hay luồng nghiệp vụ TIM/RES trong Phase 2. Lần chạy lại trên trình duyệt chưa thực hiện.

## Proposed Commit Message

`feat(core): establish CrossCare foundation and verify data access`. Nội dung bao quát cả hai phiên đang chờ commit trong [COMMIT_DRAFT](../COMMIT_DRAFT.md).

## Next Session Instructions

Đọc AGENTS.md và Project Memory, kiểm tra Git checkpoint. Nếu Phase 2 được nghiệm thu, thiết kế TIM/RES dựa trên ownership, assignment và mốc giao hàng hiện có.

## Git Status

Pending user commit. Khi kiểm tra cuối phiên, index đã chứa 76 tệp Phase 1. Các chỉnh sửa Phase 2 nằm ngoài index, gồm ba tệp mới. Agent không thực hiện thao tác stage.
