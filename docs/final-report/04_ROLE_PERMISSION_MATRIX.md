# Ma trận quyền thực tế

X = xem, T = tạo/gửi, S = sửa/xử lý, D = quyết định/phê duyệt, P = phạm vi được gán, O = dữ liệu của mình, — = không có quyền. Các ký hiệu đi cùng nhau. Vai trò và phạm vi ghi nhận theo kiểm tra ở máy chủ ngoài điều hướng.

| Chức năng | Admin | Quản lý | CSKH | Logistics | Khách |
| --- | --- | --- | --- | --- | --- |
| Tổng quan, danh sách đơn | X | X | XP | XP | XO |
| Thông báo | X/SO | X/SO | X/SO | X/SO | X/SO |
| Cảnh báo trễ, mở ticket từ cảnh báo | X | X/T | X/TP | — | — |
| Hồ sơ và ảnh | X | X/T/S | X/T/SP | — | X/T/SO |
| Phân công hỗ trợ | X | S | — | — | — |
| Phục hồi, phê duyệt, lựa chọn | X | T/D/S | T/SP | — | XO/DO |
| Kiểm chứng và điều chỉnh trước gửi | X | X/S/D | X/S/DP | — | XO/TO |
| Kết quả nhận và chất lượng nhà bán | X | X/S | X/SP | — | XO/TO |
| Chính sách và đồng ý | X/T | X | — | — | XO/SO |
| Báo cáo sự cố | X | X/S | — | — | XO/TO |
| Hành trình và mốc | X | X/S | XP | X/SP | XO |
| Giao nhận | X | X/D | XP | X/DP | XO/TO |
| Nội dung sản phẩm | X | X/T/D | — | — | X/T góp ý |
| Phiên bản hiển thị | X/T/S | X | — | — | X bản công bố |
| Khảo sát, cấu hình và tổng hợp | X/S cấu hình | X tổng hợp | — | — | XO/TO |
| Góp ý và nhiệm vụ | X | X/S/T | X/S/TP | — | XO/TO |
| Báo cáo KPI | X/S ngưỡng | X | — | — | — |
| Rà soát truy cập trong báo cáo | X/T | X/T | — | — | — |
| Quản lý tài khoản và dữ liệu nền | X/T/S | — | — | — | — |

Admin giám sát sáu module, quản lý tài khoản và dữ liệu nền. Quản lý điều phối, phân công và duyệt nghiệp vụ. CSKH xử lý việc thuộc phạm vi được giao. Logistics cập nhật vận chuyển theo phân công. Khách chỉ thao tác trên hồ sơ thuộc mình. Quản lý, CSKH và Logistics dùng Business Portal. Khách dùng Customer Portal. Nút xóa tài khoản còn thiếu ở UI. API kiểm tra quyền KPI; route KPI Business không tự chặn mọi vai trò ở tầng định tuyến nên quyền trên máy chủ vẫn là điểm quyết định.

[Cases quyền](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ vai trò](diagrams/ROLE_INTERACTION.md)
