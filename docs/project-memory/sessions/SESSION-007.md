# SESSION-007

## Session Information

- Date: 2026-11-29 (Asia/Saigon).
- Phase: 7 · Testing, Stabilization & Deployment.
- Session objective: Hoàn tất phần còn lại của nguyên mẫu, kiểm chứng bản phát hành local và in báo cáo cả bảy phase.
- Starting Git HEAD: `7bdfe80`, đã xác minh.
- Initial working tree status: Sạch.

## Planned Tasks

Tạo chế độ cùng origin, bộ dữ liệu trình diễn, sao lưu/phục hồi và kiểm thử phát hành. Rà soát dependency, kiểm tra cài sạch và ghi runbook, báo cáo, checkpoint.

## Completed Tasks

- Bản build phục vụ hai portal và API trên cùng origin, cho phép tải lại route trực tiếp. Health phản ánh kết nối SQLite. API và asset không tồn tại trả 404.
- Seed trình diễn chạy lặp và tạo mẫu cho 18 KPI. Tài khoản và JWT dùng cấu hình môi trường. Runbook tách seed demo khỏi runtime production.
- Sao lưu và phục hồi SQLite sang tệp mới. Kiểm thử ghi ngưỡng khi nguồn còn chạy rồi so sánh báo cáo đầy đủ sau phục hồi.
- Bổ sung kiểm tra phát hành với Playwright. Viết [runbook](../../operations/DEPLOYMENT.md) và [báo cáo tổng kết](../../operations/RELEASE_REPORT.md).
- Cập nhật dependency theo advisory và xác minh lockfile, Prisma, Jest và trình duyệt.

## Modified Files

Cấu hình production Nest/Vite, demo seed, script backup và release test, workspace scripts, ESLint và dependency lockfile. README, kiến trúc, báo cáo, runbook và Project Memory.

## Architecture Decisions

Dùng bản build cùng origin với backend loopback mặc định. Máy chủ bên ngoài cần bố trí TLS và lưu trữ bền vững. Tách seed nền khỏi seed demo có dữ liệu đo. Sao lưu qua SQLite sang tệp mới để giữ đường phục hồi.

## Commands Executed

`git status`, `git log`, `git diff --check`, `npm install --package-lock-only`, `npm ci`, `npm audit`, `npm audit --omit=dev`, `npm ls effect glob minimatch`, `npm run db:generate -w backend`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, Jest với coverage đích, `npm run test:release`, `npm run db:copy`, `prettier --check .`.

## Test Results

| Check                     | Result  | Evidence                                                                                        |
| ------------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| Cài sạch và audit         | PASSED  | npm ci, audit toàn bộ và audit bỏ dev báo 0 tại thời điểm kiểm tra                              |
| Prisma và build           | PASSED  | Sinh client, biên dịch hai workspace và chạy sáu migration trên DB tạm                          |
| Typecheck, lint, Prettier | PASSED  | Kiểm tra toolchain trên phiên bản cuối                                                          |
| Jest                      | PASSED  | 15/15 test; cấu hình coverage hoạt động với đích module băm mật khẩu                            |
| Edge trên bản build       | PASSED  | Hai portal, nạp sáu module, 18 KPI có mẫu, UI mobile, giới hạn quyền và route tải lại trực tiếp |
| Backup/restore            | PASSED  | CLI sao lưu; app khởi động từ bản phục hồi và trả báo cáo giống nguồn, gồm ngưỡng ghi trong WAL |
| Máy chủ bên ngoài         | NOT_RUN | Workspace chưa có đích triển khai hoặc origin thật                                              |
| npm ls                    | FAILED  | ELSPROBLEMS vì override nằm ngoài dải khai báo của một số package cha                           |

## Issues Discovered

Override ban đầu chưa thay bản đã khóa. Giải quyết lại lockfile từ manifest trong thư mục mới rồi chạy npm ci. Ba advisory đã theo dõi là GHSA-7589-6fvf-x4pw, GHSA-3g3m-2fjr-6pw4 và GHSA-g3hv-75wg-m249. Các phiên bản đã giải quyết là effect 3.22.5, glob 14.0.6 và minimatch 11.0.9 trong nhánh bị ảnh hưởng. Nhánh ESLint minimatch 3 giữ nguyên. Audit thuộc dependency đã giải quyết. Npm ls vẫn cảnh báo giới hạn phiên bản của các package cha, xem KI-009.

Tệp bằng chứng là `package-lock.json`. Blob trước phiên tại HEAD là `b56003fa150453d764bf53cc69a3a68029e7502f`. SHA-256 của lockfile đã kiểm tra là `b507044b04ef3bf3f30b0c91ef5ed7f5ef2ecb58a6429050cd610f9902257720`. Đợt lint đầu nhắc biến trình duyệt trong callback Playwright; đã sửa và kiểm tra lại.

## Remaining Tasks

Phạm vi local đã hoàn tất. Triển khai trên máy chủ công khai cần đích, tên miền, TLS và ổ dữ liệu thực tế. Đối chiếu bảng hỏi nghiên cứu khi người dùng cung cấp.

## Scope Deviations

Chuẩn hóa và diễn tập trên bản build loopback. Phạm vi runbook bao gồm triển khai trên máy chủ được cấp, chưa có phiên chạy bên ngoài workspace.

## Proposed Commit Message

`feat(release): verify CrossCare demo deployment and recovery`.

## Next Session Instructions

Đọc runbook, báo cáo và checkpoint. Khi có hạ tầng đích, dùng bản build hiện tại, xem điều kiện sao lưu và xác minh health, đăng nhập, số liệu.

## Git Status

Commit local theo quyền đã cấp. Xem hash đã xác minh ở [COMMIT_HISTORY](../COMMIT_HISTORY.md).
