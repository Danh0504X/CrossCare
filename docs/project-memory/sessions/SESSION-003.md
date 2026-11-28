# SESSION-003

## Session Information

- Date: 2026-11-28 (Asia/Saigon).
- Phase: 3 · TIM & RES.
- Session objective: Thiết lập TIM01–02 và RES01–02 giữa hai portal, kiểm chứng trên SQLite và Edge.
- Starting Git HEAD: Nhánh `main` chưa có commit.
- Initial working tree status: 76 tệp Phase 1 đã stage, Phase 2 trong working tree.

## Planned Tasks

Tạo migration cộng thêm, dùng lại phạm vi đơn, dựng hành trình và điều phối, nối ticket và phục hồi, thêm thông báo và kiểm chứng quyền qua HTTP và giao diện.

## Completed Tasks

- TIM01: Hành trình, ETA, ngày cần nhận, cập nhật trạng thái và cảnh báo nguy cơ/chậm cập nhật.
- TIM02: So sánh phí và thời gian phương thức demo, yêu cầu đổi, duyệt/từ chối, lịch sử và thông báo.
- RES01: Tạo/phân công hồ sơ theo đơn, trao đổi, bằng chứng dạng văn bản, phát hiện đơn cần chú ý và gửi thông báo.
- RES02: So sánh chi phí, quản lý duyệt phương án, khách chọn/từ chối, nhân viên hoàn tất giả lập.

## Modified Files

Schema và migration TIM/RES, backend TIM/RES/Notifications, chia sẻ phạm vi đơn, bốn tệp frontend service feature và các điểm nối route/header/API/CSS. Mở rộng test HTTP trong `backend/test/core-data.test.cjs`. Cập nhật README, kiến trúc, Project Memory.

## Architecture Decisions

TIM dùng phạm vi đơn hiện tại. RES dùng ownership của đơn cho khách hàng và phân công riêng cho support. Thay đổi nhiều bảng dùng transaction. UI đồng bộ bằng invalidation và polling 15 giây. SQLite migration thêm cột trực tiếp và tạo bảng mới.

## Commands Executed

`npm run db:generate -w backend`, `npm run db:migrate -w backend`, `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, `prettier --check .`, `git status`, `git log`, `git diff --check`. Chạy smoke test Edge trên loopback bằng Playwright với SQLite demo riêng.

## Test Results

| Check                      | Result  | Evidence                                                                                            |
| -------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| Build, typecheck, lint     | PASSED  | Vite, tsc hai workspace và ESLint                                                                   |
| Jest HTTP                  | PASSED  | 10/10 test, có TIM/RES và phân quyền                                                                |
| Migration sạch và nâng cấp | PASSED  | 3 migration trên DB trống; bản sao Phase 2 giữ 5 user, 3 order và khóa ngoại hợp lệ                 |
| Schema diff                | PASSED  | Prisma báo No difference detected                                                                   |
| Edge                       | PASSED  | Customer 390 px và manager 1280 px, đổi phương thức, thông báo, bằng chứng và phục hồi đến hoàn tất |
| Audit                      | NOT_RUN | Dependency và lockfile không đổi                                                                    |

## Issues Discovered

Git báo chuyển LF–CRLF theo thiết lập Windows. Advisory Phase 1 vẫn được theo dõi. Các mức phí, thời gian và xử lý phục hồi chỉ có ý nghĩa trong môi trường giả lập.

## Remaining Tasks

Review và commit theo snapshot thực tế. Nghiệm thu Phase 3 trước khi phát triển REL/SEC.

## Scope Deviations

Bằng chứng được lưu dạng văn bản có nhãn. Tệp đính kèm và nhập dữ liệu từ nguồn vận tải nằm ngoài triển khai hiện tại.

## Proposed Commit Message

`feat(service): establish CrossCare with delivery coordination and recovery` nếu commit chung ba phase. Xem [COMMIT_DRAFT](../COMMIT_DRAFT.md).

## Next Session Instructions

Đọc AGENTS và Project Memory, xác minh checkpoint. Sau nghiệm thu, thiết kế REL/SEC theo hợp đồng đơn hàng hiện có và phân quyền backend.

## Git Status

Pending user commit. Index giữ 76 tệp Phase 1; Phase 2 và Phase 3 nằm ngoài index.
