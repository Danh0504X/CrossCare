# SESSION-032 · Phase 08-D vòng 2

Ngày 2026-11-30, Asia/Saigon. Git xác nhận cây làm việc ban đầu sạch. HEAD `ab076ef` ghi Project Memory vòng 1. Mã vòng 1 ở `5041fb2`. Người dùng đã nghiệm thu hai checkpoint này và yêu cầu review vòng 2 trước Phase 08-E.

## Thay đổi

- TIM, REL và RES dùng bảng danh sách ở màn hình lớn và thẻ trên điện thoại. Form mở theo thao tác, giữ nội dung nhập khi ghi lỗi và đóng sau khi ghi thành công. Giữ bộ lọc mã và trạng thái. Điều hướng hai portal xuống dòng khi thiếu chỗ.
- Xác nhận cho quyết định về phương án phục hồi, hoàn tất hồ sơ, cập nhật đã giao, kiểm chứng, duyệt nội dung sản phẩm, vô hiệu hóa tài khoản, đổi vai trò và lưu trữ dữ liệu nền.
- Hai portal dùng chuông thông báo, danh sách gần đây và trang đầy đủ. API phân trang theo người nhận, có bộ lọc chưa đọc. Các liên kết dùng bộ lọc hồ sơ của module đích và quyền hiện có.
- Dữ liệu tải được tiếp tục hiển thị khi truy vấn làm mới thất bại. Thao tác ghi báo lỗi và chờ người dùng thử lại. Tổng quan Customer đếm khảo sát sau mua theo đơn đã giao và phương án đang chờ chọn theo trạng thái hồ sơ. Các thẻ việc dẫn thẳng đến hồ sơ khi chỉ có một hồ sơ phù hợp. Bộ đếm yêu cầu chờ duyệt tính theo từng yêu cầu.
- Lịch sử khảo sát ghi loại, trạng thái, thời điểm, điểm, mã đơn, hồ sơ và phiên bản có sẵn. Nhãn nghiệp vụ dùng tiếng Việt, kèm CSAT/CES tại trang đánh giá và báo cáo. Danh mục và công thức 18 KPI giữ theo phạm vi demo.

## Kiểm tra

| Kiểm tra                 | Kết quả                                                                                                                                                                                                                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typecheck, ESLint, build | PASSED                                                                                                                                                                                                                                                                  |
| Jest                     | PASSED, 25/25. Bổ sung kiểm tra phân trang 55 thông báo chưa đọc, lọc theo tài khoản và từ chối số trang sai.                                                                                                                                                           |
| Prettier                 | PASSED cho mã và script đã sửa cùng nhật ký mới và bằng chứng. Kiểm tra toàn repo không đạt vì 17 tệp tài liệu/cấu hình đã có sai khác định dạng tại checkpoint.                                                                                                        |
| `git diff --check`       | PASSED                                                                                                                                                                                                                                                                  |
| Release Test trên Edge   | PASSED. Kiểm tra form thu gọn, giữ dữ liệu nhập khi ghi lỗi, thử lại khi lỗi làm mới, hủy xác nhận, khóa gửi lặp, đánh dấu thông báo, chuyển đến hồ sơ và quyền của năm vai trò. Release tiếp tục xác minh sáu module, 18 KPI và dữ liệu MongoDB sau khi khởi động lại. |
| `npm run ui:capture`     | PASSED, 82 ảnh trước và 92 ảnh sau. Đối chiếu Edge cho năm vai trò ở 1440, 1280, 768 và 390 px, chụp ở 1440 và 390 px. [Bằng chứng](../../phase-008/evidence/session-032/README.md)                                                                                     |

## Giới hạn

- ISS-14 vẫn phụ thuộc cách trình duyệt và hệ điều hành hiển thị ô nhập ngày.
- Phản hồi khảo sát cũ thiếu phiên bản được hiển thị “Chưa đủ dữ liệu”. Phiên này dùng dữ liệu đã lưu để hiển thị lịch sử.
- KPI-02 PARTIAL ở mức demo. SEC01–02, TA01–02, CS02 còn chờ đặc tả gốc. CS03 chờ bảng hỏi chính thức và các quy tắc đo còn chờ duyệt theo Backlog.
- UX-01 chờ người dùng nghiệm thu. Môi trường kiểm thử và chụp ảnh dùng cơ sở dữ liệu cục bộ riêng. Không chạy `demo:setup` trên dữ liệu của người dùng.

## Git

Bản nháp tại [COMMIT_DRAFT](../COMMIT_DRAFT.md#session-032--ux-01-vòng-2). Người dùng review và tự commit. HEAD đã xác minh vẫn là `ab076ef`.
