# Giới hạn và việc còn lại

## Mức độ hoàn thiện theo khu vực

| Khu vực | Tổng | Đã xác minh | Một phần | Chưa có | Chưa kiểm chứng | Hoãn/ngoài phạm vi | Mức demo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CORE | 7 | 7 | 0 | 0 | 0 | 0 | Có phần A |
| RES | 11 | 10 | 0 | 0 | 1 | 0 | Có phần A |
| REL | 6 | 6 | 0 | 0 | 0 | 0 | Có phần A |
| SEC | 5 | 5 | 0 | 0 | 0 | 0 | Có phần A |
| TIM | 6 | 6 | 0 | 0 | 0 | 0 | Có phần A |
| TA | 5 | 5 | 0 | 0 | 0 | 0 | Có phần A |
| CS | 7 | 7 | 0 | 0 | 0 | 0 | Có phần A |
| ADMIN | 7 | 6 | 0 | 1 | 0 | 0 | Có phần A |
| KPI | 4 | 2 | 0 | 0 | 1 | 1 | Có phần A |
| OPS | 5 | 2 | 0 | 0 | 3 | 0 | Có phần A |
| ACAD | 1 | 0 | 1 | 0 | 0 | 0 | Xem B/C |
| OOS | 2 | 0 | 0 | 0 | 0 | 2 | Xem B/C |

Phạm vi chức năng bao quát cả hai cổng và 12 nhóm giải pháp. Kiểm thử sau restart là bằng chứng về lưu bền, còn độ ổn định dưới tải chưa đo. Các ca giao trễ, sai hàng và khảo sát cho thấy liên thông, trong khi bước chuẩn bị dữ liệu đôi lúc cần trợ giúp kỹ thuật. Chụp màn hình ở hai kích thước và kiểm tra bộ lọc, hộp xác nhận, lỗi tải trên Edge cho thấy mức sử dụng ở kịch bản chính. Tính chính xác trong prototype dựa vào quy tắc và cỡ mẫu ở ca đã chạy. Đối chiếu học thuật và tích hợp nguồn ngoài còn phụ thuộc dữ liệu và yêu cầu thực tế.

Nhóm A gồm các phần ưu tiên trình diễn tại checkpoint này. Mã gồm F01, F02, F03, F04, F05, F06, F07, F09, F10, F13, F17, F18, F23, F27, F29, F35, F41, F42, F43, F44, F45, F46, F47, F52, F55, F59. Nhóm B và C ghi điều kiện cụ thể cho các phần còn lại. B có thể trình bày trong phạm vi bằng chứng. C chỉ giải thích hoặc để dành cho kiểm chứng sau.

| Chức năng | Nhóm demo | Căn cứ hoặc giới hạn |
| --- | --- | --- |
| F08 · Cảnh báo giao trễ | B | Phạm vi kiểm chứng: J,R. |
| F11 · Gửi lời nhắn chủ động theo đơn | C | Đã đọc mã; cần thao tác thử riêng. |
| F12 · Phân công nhân viên | B | Phạm vi kiểm chứng: J. |
| F14 · Đề xuất và so sánh phục hồi | B | Dữ liệu/tác động bên ngoài mô phỏng. Phạm vi kiểm chứng: J. |
| F15 · Duyệt hoặc từ chối phương án | B | Phạm vi kiểm chứng: J. |
| F16 · Khách lựa chọn phương án | B | Dữ liệu/tác động bên ngoài mô phỏng. Phạm vi kiểm chứng: J. |
| F19 · Xem và kiểm chứng đóng gói | B | Phạm vi kiểm chứng: J,R. |
| F20 · Yêu cầu điều chỉnh đơn | B | Phạm vi kiểm chứng: J. |
| F21 · Xem xét điều chỉnh | B | Phạm vi kiểm chứng: J. |
| F22 · Mở hỗ trợ từ sai lệch | B | Phạm vi kiểm chứng: J. |
| F24 · Chất lượng nhà bán | B | Phạm vi kiểm chứng: J. |
| F25 · Đọc và công bố chính sách | B | Phạm vi kiểm chứng: J. |
| F26 · Đổi lựa chọn đồng ý | B | Phạm vi kiểm chứng: J. |
| F28 · Xác minh và cập nhật sự cố | B | Phạm vi kiểm chứng: J,R. |
| F30 · Khai ngày cần nhận | B | Phạm vi kiểm chứng: J. |
| F31 · Cập nhật ETA và mốc giao | B | Dữ liệu/tác động bên ngoài mô phỏng. Phạm vi kiểm chứng: J,R. |
| F32 · Rà soát nguy cơ định kỳ | B | Phạm vi kiểm chứng: J. |
| F33 · So sánh và yêu cầu đổi giao nhận | B | Dữ liệu/tác động bên ngoài mô phỏng. Phạm vi kiểm chứng: J. |
| F34 · Xem xét thay đổi giao nhận | B | Dữ liệu/tác động bên ngoài mô phỏng. Phạm vi kiểm chứng: J,R. |
| F36 · Tải ảnh, lưu nháp và kiểm tra kỹ thuật | B | Phạm vi kiểm chứng: J. |
| F37 · Kiểm duyệt, bản địa hóa và công bố | B | Phạm vi kiểm chứng: J. |
| F38 · Quản lý phiên bản hiển thị | B | Phạm vi kiểm chứng: J. |
| F39 · Góp ý nội dung và hình ảnh | B | Phạm vi kiểm chứng: J. |
| F40 · Mở hoặc đóng khảo sát | B | Phạm vi kiểm chứng: J. |
| F48 · Xóa tài khoản chưa có nghiệp vụ qua backend | B | Phạm vi kiểm chứng: J. |
| F49 · Nút xóa tài khoản trên giao diện | C | Chưa có trên giao diện. |
| F50 · Quản lý nhà bán và sản phẩm | B | Phạm vi kiểm chứng: J. |
| F51 · Danh sách khách và nhân sự | B | Phạm vi kiểm chứng: J. |
| F53 · Cấu hình phương thức giao nhận | B | Phạm vi kiểm chứng: J. |
| F54 · Báo cáo 18 chỉ tiêu và lọc kỳ | B | Phạm vi kiểm chứng: J,R. |
| F56 · Seed nền và dữ liệu showcase | B | Dữ liệu/tác động bên ngoài mô phỏng. Phạm vi kiểm chứng: J,R,C. |
| F57 · Tạo snapshot và khôi phục demo | C | Đã đọc mã; cần thao tác thử riêng. |
| F58 · Reset Demo qua Admin | C | Đã đọc mã; cần thao tác thử riêng. |
| F60 · Đăng nhập và nghiệp vụ hosted | C | Thiếu URL và bằng chứng thực chạy. |
| F61 · Bảng hỏi minh họa và ánh xạ chính thức | B | Chỉ chiếu bảng hỏi minh họa, giải thích thiếu đối chiếu học thuật. |
| F62 · Căn chỉnh KPI với đặc tả gốc | C | Đã hoãn đối chiếu công thức. |
| F63 · Thanh toán, vận chuyển thật và tích hợp sàn | C | Ngoài mục tiêu nguyên mẫu. |
| F64 · AI và đăng ký công khai | C | Ngoài mục tiêu nguyên mẫu. |
| F65 · Ghi và xem lượt rà soát truy cập | B | Phạm vi kiểm chứng: J. |
| F66 · Tải CSV theo bộ lọc | C | Có mã và nút Tải CSV, chưa kiểm tra tệp tải về phiên này. |

## Danh sách vấn đề

| ID | Chức năng | Vấn đề | Trạng thái | Tác động demo | Ưu tiên | Hướng xử lý | Trước bảo vệ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F-01 | Hosted | Người dùng báo Vercel đã deploy nhưng thiếu URL/gói Render và bằng chứng backend/DB | BLOCKED | Online chưa được nghiệm thu | P0 nếu bắt buộc online | Xác nhận URL, thử health, đăng nhập, đọc đơn và mốc bằng tài khoản demo | Có nếu trình diễn online |
| F-02 | Phục hồi demo | Bản phục hồi mới cần snapshot có sẵn và đổi kết nối có chủ đích | IMPLEMENTED | Không thể trình diễn reset ngay trên hệ thống đang dùng | P1 | Diễn tập trên database thử độc lập | Chỉ nếu trình diễn reset |
| F-03 | Độ trễ login | Hai request nối tiếp. Cold start nếu Render Free vẫn là giả thuyết của bản hosted | BLOCKED | Chờ đầu buổi nếu bản free đã ngủ | P1 | Đo lượt nguội/ấm và từng request | Có nếu online |
| F-04 | Bảng hỏi nghiên cứu | Chưa có tài liệu gốc để xác nhận 25 mục demo trùng thang đo chính thức | PARTIAL | Chỉ minh họa vận hành khảo sát | P1 | Bổ sung đối chiếu khi nhận thang đo chính thức | Cần nói rõ giới hạn |
| F-05 | KPI | Tổng thể CS03 dùng câu minh họa; một số chỉ tiêu thiếu đối chiếu gốc | DEFERRED | Hiểu kết quả là số vận hành demo | P1 | Giữ công thức đã chạy và ghi điều kiện mẫu | Cần nói rõ giới hạn |
| F-06 | Xóa tài khoản | Có điểm xử lý backend và kiểm thử; giao diện thiếu nút | NOT_IMPLEMENTED | Trình diễn vô hiệu hóa qua giao diện | P2 | Xem xét sau đợt bảo vệ | Không |
| F-07 | Kiểm tra UI | Nhiều nhánh đủ bằng chứng backend nhưng chỉ xem màn hình, chưa thao tác mọi tổ hợp trên mobile | PARTIAL | Ưu tiên kịch bản đã chạy | P2 | Rehearsal đúng thiết bị và kịch bản | Có cho thiết bị trình chiếu |
| F-09 | Sàn, thanh toán, vận tải | Các sự kiện và tiền trong fixture là dữ liệu mô phỏng | OUT_OF_SCOPE | Chỉ minh họa điều phối | P3 | Chỉ xem xét tích hợp khi có đối tác, quyền và quy trình đối soát | Không |
| F-10 | AI, đăng ký công khai, bảo vệ hạ tầng chuyên sâu | Ngoài mục tiêu nguyên mẫu | OUT_OF_SCOPE | Trình bày phạm vi đúng | P3 | Xem xét trong dự án mở rộng riêng | Không |

Nhóm A gồm chức năng có luồng hợp lệ qua giao diện và dữ liệu trong thử nghiệm local như đăng nhập, thông báo, đọc đơn, mở hồ sơ, ảnh bằng chứng, khảo sát và nhiệm vụ. Nhóm B gồm cảnh báo trễ, phục hồi chi phí, KPI, duyệt nội dung và điều phối mô phỏng, với lưu ý về chuẩn bị dữ liệu hoặc nhánh chỉ kiểm chứng qua backend. Nhóm C gồm reset/restore, xóa tài khoản qua UI, bản online chưa đo và các hành vi ngoài phạm vi.
