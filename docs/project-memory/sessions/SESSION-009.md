# SESSION-009

## Session Information

- Date: 2026-11-29 (Asia/Saigon).
- Phase: 8 · bước 08-B Academic Alignment, theo kế hoạch khắc phục người dùng đã duyệt.
- Session objective: Gắn nhãn bảng hỏi minh họa, phiên bản hóa bảng hỏi, tách mã KPI khỏi mã biến, bỏ cách tính KPI theo vị trí câu hỏi, rà soát công thức và kiểm thử hồi quy KPI. Chỉ thực hiện phạm vi 08-B.
- Starting Git HEAD: `ced3dbc`, đã xác minh.
- Initial working tree status: chỉ có 11 ảnh chưa rõ nguồn gốc trong `docs/phase-008/evidence/`, giữ nguyên.

## Planned Tasks

Đọc kế hoạch khắc phục, PHASE_008_REPORT, ACADEMIC_ALIGNMENT, REQUIREMENTS_TRACEABILITY. Kiểm tra mã KPI, bảng hỏi, test, seed và giao diện. Triển khai registry phiên bản, lưu câu trả lời theo mã biến, đổi mã KPI, migration bảo toàn dữ liệu, nhãn trên giao diện; cập nhật test và tài liệu.

## Completed Tasks

- `questionnaire.ts` thành registry phiên bản: `DEMO-2026-11`, nhãn "Bảng hỏi minh họa", `official: false`, ghi chú, thang 1–5 và 25 biến có mã ổn định. Hàm kiểm tra bộ câu trả lời và đọc điểm theo mã.
- API khảo sát nhận `answers` dạng đối tượng theo mã biến, kiểm tra đủ và đúng mã, điểm trong thang, phiên bản đang dùng (409 nếu cũ). Lưu `questionnaireVersion`.
- Mã KPI đổi thành `KPI_RES01`…`KPI_CS03`, catalog khai báo `module` và `variables`. KPI dựa trên khảo sát dùng `variableScore` đọc theo mã; thiếu biến nguồn thì báo chưa đủ dữ liệu.
- Migration `20261129000400_academic_alignment`: thêm cột, chuyển câu trả lời dạng mảng sang đối tượng theo mã biến, gán phiên bản cho phản hồi cũ, đổi mã ngưỡng KPI đã lưu. Không xóa dữ liệu.
- Giao diện: thông báo bảng hỏi minh họa trên form khảo sát và bảng biến quan sát, cột "Mã biến", chú thích mã KPI và nguồn bảng hỏi trên Báo cáo KPI, cột "Biến nguồn" trong bảng và CSV.
- Rà soát mô tả và truy vấn của 18 KPI, không phát hiện sai lệch.
- Cập nhật seed demo, Jest, kiểm thử phát hành, kiến trúc, phạm vi, runbook, truy vết, đối chiếu học thuật và báo cáo Phase 08.

## Modified Files

`backend/prisma/schema.prisma`, migration mới, `backend/prisma/demo.ts`, `backend/src/modules/cs/questionnaire.ts`, `backend/src/modules/cs/cs.module.ts`, `backend/src/shared/kpi/catalog.ts`, `backend/src/shared/kpi/kpi.module.ts`, `backend/test/core-data.test.cjs`, `frontend/src/features/service/SatisfactionPage.tsx`, `frontend/src/features/service/KpiPage.tsx`, `scripts/verify-release.mjs`, `docs/architecture/SYSTEM_ARCHITECTURE.md`, `docs/requirements/PRODUCT_SCOPE.md`, tài liệu `docs/phase-008/`, bằng chứng `docs/phase-008/evidence/session-009/` và Project Memory.

## Architecture Decisions

ADR-030 registry bảng hỏi có phiên bản, câu trả lời theo mã biến. ADR-031 mã KPI `KPI_…` và biến nguồn khai báo; migration bảo toàn. ADR-032 không tự commit khi chưa có xác nhận trong phiên. Stack và kiến trúc giữ nguyên.

## Commands Executed

`git status`, `git log`, `npm run db:generate -w backend`, `tsc --noEmit`, `npm run typecheck`, `npm run lint`, `npm run build` (PowerShell, `VITE_API_URL=/api`), `npm test`, `npm run test:release`, script Playwright và SQLite tạm trong scratchpad (migration trên snapshot demo cũ, gửi khảo sát qua form thật), `prettier --write` cho tệp đã sửa, `prettier --check .`, `git diff --check`.

## Test Results

| Check                                   | Result | Evidence                                                                                                                                                                                                  |
| --------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typecheck, lint                         | PASSED | Lần lint đầu báo biến không dùng trong test; đã sửa và chạy lại                                                                                                                                           |
| Build                                   | PASSED | Hai workspace, PowerShell                                                                                                                                                                                 |
| Jest                                    | PASSED | 15/15. CS: từ chối mảng, thiếu mã, thừa mã, điểm 6 (400), phiên bản cũ (409), lưu theo mã và phiên bản. KPI: 18 mã mới, khóa đảo thứ tự, mã `RES1` bị từ chối                                             |
| test:release                            | PASSED | Ngưỡng `KPI_RES01`, 18 KPI có mẫu, khôi phục SQLite                                                                                                                                                       |
| Migration trên snapshot demo cũ         | PASSED | [migration-check.json](../../phase-008/evidence/session-009/migration-check.json): mảng → đối tượng, phiên bản gán, `RES1`/`SEC3` → `KPI_RES01`/`KPI_SEC03`, integrity ok, 18 KPI trùng khớp trước và sau |
| Gửi khảo sát qua form thật và giao diện | PASSED | [ui-08b.json](../../phase-008/evidence/session-009/ui-08b.json): lưu theo mã biến, nhãn hiển thị, lọc module TA đúng, không tràn ngang mobile                                                             |
| Prettier, git diff --check              | PASSED |                                                                                                                                                                                                           |

## Issues Discovered

- Thiếu favicon gây lỗi 404 `/favicon.ico` trên console (ISS-25, P2), ghi cho 08-D.
- Lần đọc SQLite đầu trong script kiểm tra giao diện báo "disk I/O error" do đọc khi backend chưa thoát hẳn; sửa script chờ tiến trình thoát. Không liên quan mã nguồn.

## Remaining Tasks

08-C, 08-D, 08-E theo PHASE_008_REPORT. Thay câu chữ bảng hỏi khi người dùng cung cấp bảng hỏi chính thức.

## Scope Deviations

Không. Không tạo câu chữ bảng hỏi mới. Không thay đổi stack hoặc kiến trúc.

## Proposed Commit Message

`feat(cs): version the illustrative questionnaire and separate KPI codes`. Chi tiết tại [COMMIT_DRAFT](../COMMIT_DRAFT.md).

## Next Session Instructions

Xác minh người dùng đã commit 08-B và kiểm tra hash. Bắt đầu 08-C: lập kế hoạch cho sáu workflow liên thông, thông báo nội bộ, ảnh bằng chứng RES, tách quyền Admin/Manager và CRUD dữ liệu nền.

## Git Status

Người dùng yêu cầu commit sau khi xem báo cáo. Checkpoint `d94711b`, xem [COMMIT_HISTORY](../COMMIT_HISTORY.md).
