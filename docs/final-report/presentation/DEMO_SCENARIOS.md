# Kịch bản trình diễn

## Chính · Cảnh báo giao trễ thành hồ sơ hỗ trợ
Dùng môi trường local fixture. Chọn tài khoản theo vai trò ngay trên trang Đăng nhập. Người chuẩn bị dựng CC-1001 đang vận chuyển với ETA quá hạn một phút, trước khi khách được ghi giao thành công, và kiểm tra có thông báo chưa chuyển thành hồ sơ. Release đã chạy chính xác đoạn tạo điều kiện bằng API rồi mở thông báo và chuyển hồ sơ qua Edge. Các đoạn phục hồi và khảo sát được xác nhận trên ca khác; chỉ nối trên sân khấu sau khi chạy thử toàn đoạn.

| Bước | Vai trò | Trang | Thao tác | Dữ liệu | Kết quả | Lời trình bày | Giá trị |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Quản lý | Đăng nhập | Chọn Quản lý chất lượng, bấm Đăng nhập | Fixture CC-1001 đã phát cảnh báo | Vào cổng doanh nghiệp | “Quản lý nhận việc theo vai trò.” | Phân luồng |
| 2 | Quản lý | Thông báo | Bấm **Xem cảnh báo hỗ trợ** | Cảnh báo CC-1001 | Mở cảnh báo đúng đơn | “Mốc giao làm phát sinh công việc.” | Chủ động |
| 3 | Quản lý | Hỗ trợ khách hàng | Bấm **Tạo hồ sơ từ cảnh báo** | Chọn đúng CC-1001 | **Đã tạo hồ sơ hỗ trợ** | “Nhân viên tiếp tục xử lý trên một hồ sơ có thể theo dõi.” | Điều phối |

## Tình huống bổ sung

| Tình huống | Cách trình bày | Ý nghĩa |
| --- | --- | --- |
| Kiểm chứng | Quản lý mở **Mở kiểm chứng đơn** từ thông báo với CC-1003 sai số lượng 2. Minh họa cảnh báo trước giao và trình bày bằng chứng về chặn bàn giao. | Ngăn sai sót trước giao |
| Nhận sai | Khách dùng đơn đã giao CC-1001 trong fixture riêng, mở Độ tin cậy đơn hàng và báo sai; mở hồ sơ để thêm ảnh. CSKH mở hồ sơ và bấm **Lưu kết luận xác minh**, xác nhận. | Quyết định cùng chứng cứ |
| Quyền riêng tư | Khách mở An toàn và riêng tư, đọc mục đích công bố. Quản lý mở **Mở báo cáo sự cố** từ thông báo đã chuẩn bị. | Có lịch sử và người xử lý |
| Hình ảnh | Quản lý mở Thông tin sản phẩm xem bản nháp và tiêu chí. Chuyển khách, mở nội dung công bố **Túi đeo mẫu**. | Tách kiểm tra kỹ thuật và kiểm duyệt |
| Hài lòng | Khách mở **Đánh giá đơn hàng**, kiểm tra mã đơn và **Gửi đánh giá sau mua**. CSKH dùng một góp ý ưu tiên đã chuẩn bị để minh họa **Tạo nhiệm vụ cải thiện**. | Chuyển phản hồi thành công việc |
| Quản trị | Admin mở **Quản lý tài khoản**, tìm tài khoản fixture, đổi trạng thái và lưu qua hộp xác nhận. | Hiệu lực quyền và tách vai trò |
