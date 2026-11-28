# SESSION-005

## Session Information

- Date: 2026-11-29 (Asia/Saigon).
- Phase: 5 · TA & CS.
- Session objective: Nối nội dung sản phẩm, trải nghiệm, khảo sát và góp ý giữa hai portal.
- Starting Git HEAD: `aca5252`, đã xác minh bằng Git.
- Initial working tree status: Sạch.

## Planned Tasks

Thêm schema và migration cộng thêm. Dựng TA cho nội dung, ảnh và bố cục. Dựng CS cho khảo sát, thống kê, góp ý và cải thiện. Kiểm tra quyền và hai portal, cập nhật Project Memory, tạo commit local.

## Completed Tasks

- TA01: Upload PNG/JPEG, rà soát ngưỡng kỹ thuật, nội dung tiếng Việt, ghi chú và công bố; lưu trữ bản trước.
- TA02: Hai mẫu bố cục, phiên bản hoạt động, điểm và báo cáo ảnh mờ/nội dung khó hiểu theo phiên bản.
- CS01: Khảo sát sau mua, sau hỗ trợ, 25 mục chất lượng demo, mở/đóng và công thức Mean, CSAT, CES, điểm hài lòng tổng thể.
- CS02: Góp ý theo phạm vi, phân loại thủ công, phản hồi, tạo nhiệm vụ và ghi kết quả.

## Modified Files

Schema, migration, TA + trình đọc metadata ảnh, CS + bảng hỏi, test HTTP và ESLint. Hai trang frontend, đăng ký route, CSS và API client hỗ trợ multipart và blob. README, kiến trúc và Project Memory.

## Architecture Decisions

Ảnh lưu bằng SQLite BLOB tối đa 2 MiB. Ngưỡng độ phân giải xét cạnh dài/ngắn, kiểm duyệt hình ảnh và tiếng Việt thủ công. Phản hồi khảo sát gắn với ngữ cảnh đã hoàn thành và chủ sở hữu. Xem DECISIONS.

## Commands Executed

`git status`, `git log`, `git diff --check`, `npm run db:generate -w backend`, `npm run db:migrate -w backend`, `prisma migrate diff`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, `prettier --check .`. Chạy Playwright/Edge trên hai app loopback và SQLite riêng.

## Test Results

| Check                  | Result  | Evidence                                                                                                                      |
| ---------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Build, typecheck, lint | PASSED  | Vite/tsc hai workspace, ESLint                                                                                                |
| HTTP và Jest           | PASSED  | 14/14 test, gồm quyền bản nháp, ảnh, survey, công thức và góp ý                                                               |
| SQLite                 | PASSED  | Migration sạch và nâng cấp từ Phase 4 giữ dữ liệu, khóa ngoại hợp lệ                                                          |
| Schema diff            | PASSED  | Prisma báo No difference detected                                                                                             |
| Edge                   | PASSED  | Desktop 1280 px và customer 390 px. Upload PNG, duyệt, xem, báo lỗi trực quan; khảo sát 25 mục, kết quả và góp ý đến hoàn tất |
| npm audit              | NOT_RUN | Dependency và lockfile giữ nguyên                                                                                             |

## Issues Discovered

Lượt Edge đầu dùng bộ chọn nhãn chính xác cho select sản phẩm và hết thời hạn. Đã sửa bộ chọn QA và chạy thành công. Câu chữ 25 mục dùng dữ liệu demo do bảng hỏi gốc chưa có trong workspace.

## Remaining Tasks

Nghiệm thu Phase 5 rồi nối 18 KPI liên module. Đối chiếu bộ câu hỏi với tài liệu nghiên cứu nếu được cung cấp.

## Scope Deviations

TA hiển thị thông số, bảng kích thước và hướng dẫn dạng văn bản trong bản nội dung; tệp tài liệu riêng chưa được hỗ trợ. Kiểm tra kỹ thuật ảnh dùng metadata, kiểm duyệt trực quan do người quản lý thực hiện.

## Proposed Commit Message

`feat(experience): add product review and satisfaction workflows`.

## Next Session Instructions

Đọc AGENTS và Project Memory, đối chiếu Git. Phase 6 dùng lại số liệu CS, TA và REL, ghi công thức và mẫu số cho mỗi KPI.

## Git Status

Commit local theo quyền người dùng đã cấp. Hash checkpoint đã xác minh được ghi ở [COMMIT_HISTORY](../COMMIT_HISTORY.md).
