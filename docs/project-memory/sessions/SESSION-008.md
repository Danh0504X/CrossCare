# SESSION-008

## Session Information

- Date: 2026-11-29 (Asia/Saigon).
- Phase: 8 · Academic Alignment & Presentation Readiness.
- Session objective: Đánh giá toàn hệ thống so với phạm vi, khóa luận và yêu cầu trình diễn; lập kế hoạch khắc phục. Không chỉnh sửa diện rộng.
- Starting Git HEAD: `3104b6a`, đã xác minh. Mã nguồn trùng checkpoint phát hành `55f484b`.
- Initial working tree status: chỉ có `docs/phase-008/` chưa track, chứa 11 ảnh tạo lúc 01:33 cùng ngày, không rõ phiên chụp. Đã giữ nguyên.

## Planned Tasks

Đọc Project Memory; kiểm tra Git và checks; truy vết yêu cầu; duyệt UI với năm Role ở desktop và mobile; chạy sáu kịch bản nghiệp vụ; kiểm tra reset, sao lưu, khôi phục và phục hồi khi backend ngừng; viết sáu tài liệu Phase 08; cập nhật Project Memory.

## Completed Tasks

- Chạy generate, build, typecheck, lint, Jest và test phát hành.
- Dựng SQLite tạm trong thư mục scratchpad của phiên, chạy migration, seed nền, seed demo và tạo snapshot gốc. Chạy bản build cùng origin ở cổng 3310 và 3320.
- Duyệt 86 trang/hộp thoại bằng Edge qua Playwright, chụp ảnh và đo tràn ngang, lỗi console, nhãn tiếng Anh.
- Chạy sáu kịch bản nghiệp vụ (88 lời gọi API) và chụp giao diện kết quả.
- Diễn tập sao lưu khi đang chạy, reset bằng snapshot, khôi phục bản sau kịch bản, ngắt và khởi động lại backend khi trình duyệt đang mở.
- Viết tài liệu tại `docs/phase-008/` và lưu 27 ảnh cùng 3 log JSON tại `docs/phase-008/evidence/session-008/`.

## Modified Files

Mới: `docs/phase-008/REQUIREMENTS_TRACEABILITY.md`, `UI_UX_AUDIT.md`, `BUSINESS_VALIDATION.md`, `ACADEMIC_ALIGNMENT.md`, `DEMO_RUNBOOK.md`, `PHASE_008_REPORT.md`, thư mục `evidence/session-008/`. Cập nhật: BACKLOG, KNOWN_ISSUES, ROADMAP, PROJECT_STATE, HANDOFF, CHANGELOG, DECISIONS, COMMIT_DRAFT và session log này. Không sửa mã nguồn, schema, dependency hoặc database của người dùng.

## Architecture Decisions

ADR-027 đến ADR-029: phiên đánh giá không đổi mã; Reset Demo tạm thời bằng khôi phục snapshot; không viết lại câu chữ 25 biến khi chưa có bảng hỏi chính thức.

## Commands Executed

`git status`, `git log`, `npm run db:generate -w backend`, `npm run build`, `npm run build -w frontend` (PowerShell), `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:release` (hai lần), `node backend/scripts/migrate.mjs`, `tsx prisma/seed.ts`, `tsx prisma/demo.ts`, `npm run db:copy`, khởi động `node dist/src/main.js` với SQLite tạm, các script Playwright tạm trong scratchpad, `prettier --check` cho tài liệu mới, `git diff --check`.

## Test Results

| Check                                   | Result  | Evidence                                                                          |
| --------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| Build, typecheck, lint                  | PASSED  | Hai workspace                                                                     |
| Jest                                    | PASSED  | 15/15                                                                             |
| test:release lần 1                      | FAILED  | Bản build từ Git Bash có API URL sai; trình duyệt không đăng nhập được (KI-011)   |
| test:release lần 2                      | PASSED  | Sau khi build frontend bằng PowerShell                                            |
| Duyệt UI năm Role, desktop và mobile    | PASSED  | 0 tràn ngang, 0 lỗi console; vấn đề ghi tại UI_UX_AUDIT                           |
| Sáu kịch bản nghiệp vụ                  | PASSED  | 88 lời gọi, 0 ngoài mong đợi; khoảng trống liên thông ghi tại BUSINESS_VALIDATION |
| Sao lưu, reset snapshot, khôi phục      | PASSED  | recovery.json                                                                     |
| Prettier tài liệu mới, git diff --check | PASSED  |                                                                                   |
| Máy chủ bên ngoài                       | NOT_RUN | Chưa có hạ tầng                                                                   |

## Issues Discovered

24 vấn đề ISS-01 đến ISS-24 tại [PHASE_008_REPORT](../../phase-008/PHASE_008_REPORT.md). P0: ISS-01 bảng hỏi demo hiển thị như biến nghiên cứu. P1: thông báo nội bộ, ảnh bằng chứng RES, Reset Demo, Admin riêng, liên thông tự động, tổng quan có chỉ số, mã biến trùng mã KPI, CRUD dữ liệu nền. Ghi mới KI-010 đến KI-012.

Lần chạy `test:release` thất bại để lại thư mục tạm `crosscare-release-*` trong thư mục Temp của Windows; không tự xóa. Server kiểm tra lần đầu trả trang trắng sau khi build lại vì giữ trang chính cũ trong bộ nhớ; khởi động lại thì đúng.

## Remaining Tasks

Chờ người dùng trả lời bốn câu hỏi trong báo cáo, sau đó thực hiện các bước 08-B đến 08-E đã được duyệt.

## Scope Deviations

Kịch bản nghiệp vụ nhập liệu qua API của form thay cho gõ trên giao diện, sau đó đối chiếu bằng ảnh chụp. Không thiết kế lại giao diện. Không tạo nội dung bảng hỏi.

## Proposed Commit Message

`docs(phase-008): assess academic alignment and presentation readiness`.

## Next Session Instructions

Đọc PHASE_008_REPORT, ACADEMIC_ALIGNMENT và câu trả lời của người dùng. Bắt đầu từ 08-B hoặc 08-C theo phạm vi được duyệt. Build bằng PowerShell và dùng SQLite tạm hoặc database demo riêng khi kiểm thử.

## Git Status

Commit local theo quyền đã cấp. Xem hash đã xác minh ở [COMMIT_HISTORY](../COMMIT_HISTORY.md).
