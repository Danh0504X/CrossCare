# SESSION-044 · Academy V2

02/12/2026. Checkpoint đầu phiên `5b9ceb9`, có WIP SESSION-043.

## Vòng 1: Đề xuất

Đối chiếu `CrossCare_Academy_9.6 (1).html` với frontend hiện tại:
- 150 nhiệm vụ khớp 100% với `missions.json`.
- Số liệu β, mean, f² khớp `04_RESEARCH_SOURCE.txt`.

Ghi nhận 8 lỗi số liệu (P0) và viết [đề xuất V2](../../frontend-redesign/REDESIGN_PROPOSAL_V2.md).

## Vòng 2: Triển khai

Người dùng giao triển khai theo đề xuất, không dùng backend, bảng xếp hạng chỉ để vui trong một phiên. Các quyết định tự chọn:
- Giữ hai bộ bài dạng tab.
- Hài lòng và nhà bán cộng dồn từ 55/60 như 9.6.
- Bảng xếp hạng dùng sessionStorage, xếp theo XP của từng hồ sơ.
- Báo cáo bổ sung phụ lục `11_ACADEMY_FRONTEND_ADDENDUM.md` và giữ tài liệu portal làm lịch sử.

Đã làm:
- `score.ts` chấm điểm như `submit()` của 9.6.
- `store.ts`, `stats.ts`, `CasePlayer.tsx`, `Report.tsx`, `Profile.tsx`, `sfx.ts`.
- `guidance.json` trích từ 9.6.
- Viết lại `App.tsx`, `Arena.tsx`, `academy.css`, `model.ts`. Xóa `Missions.tsx`.
- Dữ liệu chuyển thành JSON tĩnh tải bằng `fetch`, các route tải lazy. Gói JS chính còn 331 KB và hết cảnh báo chunk.
- Sửa 7 lỗi số liệu trong mã. Lỗi thứ 8 là báo cáo lỗi thời, được xử lý bằng phụ lục.

Sự cố trong phiên: Prettier định dạng lại tệp JSON dữ liệu. Đã khôi phục đúng byte từ HEAD (nội dung không đổi) và thêm thư mục dữ liệu vào `.prettierignore`.

## Kiểm tra

PASSED:
- `npm run lint`, Prettier.
- `npm run build -w frontend` chạy bằng PowerShell.
- `node scripts/verify-academy.mjs`:
  - Dữ liệu khớp 2.0 và 9.6.
  - Chấm điểm khớp `submit()` gốc của 9.6 trên 20.400 lượt.
  - Edge ở 1440/1024/390 px: chơi và tiếp tục hồ sơ, 5 bàn thực hành, thử thách, ô số liệu báo cáo, CSV, bảng xếp hạng phiên.

NOT_RUN: thử với người học thật, trình đọc màn hình.

## Kết quả

Commit `97123f0` đã xác minh bằng `git rev-parse`. Project Memory, `docs/final-report/` và SESSION-043 để ở working tree chờ người dùng review.
