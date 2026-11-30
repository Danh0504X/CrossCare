# SESSION-031 · UX-01 vòng 1 và KPI ở mức demo

Ngày 2026-11-30, Asia/Saigon. Bắt đầu tại HEAD `60064f6`, working tree sạch. Người dùng yêu cầu tạm dừng phát triển sâu KPI, chỉ giữ KPI dùng được cho demo, và bắt đầu cải thiện UX/UI toàn hệ thống.

## Hoàn tất

- Công cụ `npm run ui:capture [thư mục]` (`scripts/capture-ui.mjs`): dựng database demo tạm, chụp toàn trang cho năm vai trò ở desktop 1366 px và mobile 390 px, xóa database khi xong. Dùng làm bằng chứng trước/sau.
- Tổng quan theo vai trò: thẻ việc cần xử lý cho từng vai trò (Admin chỉ giám sát), khối chỉ tiêu chất lượng cho Admin/Manager kèm KPI chưa đạt, thẻ module có mô tả. Hàm định dạng KPI tách sang `kpiFormat.ts` để Tổng quan không tải thư viện biểu đồ.
- Khung giao diện: tiêu đề portal tiếng Việt, sidebar chia nhóm, header không lặp nhãn vai trò, avatar, header mobile một dòng; mọi trang có `PageHeading` kèm mô tả.
- Bộ lọc mã/trạng thái (`ListFilter`) cho TIM, REL, RES; thẻ TIM đã giao ẩn mục trống.
- Báo cáo KPI: công thức thu gọn dưới tên chỉ số, biểu đồ chỉ gồm tỷ lệ "càng cao càng tốt", "Chưa đạt" tông cảnh báo.
- Phản hồi: nút một bước báo "Đã lưu"; lỗi validate và lỗi HTTP phổ biến có thông điệp tiếng Việt; trang 404 trong portal không lồng `main`.
- KPI cho demo: chạy lại `demo:setup`/`db:seed:demo` trên database demo đã có sẽ điền các trường KPI-02 còn trống của fixture DEMO-701/702 (cam kết, tuyến, thời điểm phát hiện, thời điểm kết luận, loại sự cố), để RES01/TIM01/TIM02 có giá trị. KPI-02 tạm dừng ở mức này.
- Cập nhật [UI_UX_AUDIT](../../phase-008/UI_UX_AUDIT.md#tiến-độ-khắc-phục--ux-01-vòng-1-session-031) và lưu 7 ảnh đại diện trong `docs/phase-008/evidence/session-031/`.

## Kiểm tra

| Check | Result | Evidence |
| --- | --- | --- |
| Typecheck, lint, Prettier, `git diff --check` | PASSED | |
| Build | PASSED | Frontend bằng PowerShell (KI-011) |
| Jest | PASSED | 25/25 |
| Release Edge | PASSED | Gồm nhánh làm mới trường KPI khi fixture đã có |
| Chụp giao diện | PASSED | 62 ảnh trước, 62 ảnh sau; kiểm tra trực quan Tổng quan, KPI, RES, TIM ở hai khung nhìn |

## Còn lại của UX-01

ISS-15 (form trong thẻ đơn đang xử lý), ISS-16 (hộp xác nhận), ISS-02, ISS-14, ISS-20, ISS-21, ISS-23; trung tâm thông báo có phân trang.

## Git

Commit local tại `5041fb2` theo xác nhận commit của người dùng trong phiên (ADR-032), đã xác minh bằng `git log`. Không push. Chưa chạy `db:seed:demo` trên database demo của người dùng; người dùng tự chạy khi muốn làm mới fixture.
