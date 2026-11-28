# Phạm vi sản phẩm

CrossCare hiện thực các hàm ý quản trị từ nghiên cứu chất lượng dịch vụ và sự hài lòng trong CBEC tại Việt Nam. Demo dùng giao dịch mô phỏng và vận hành nghiệp vụ nội bộ trên API và DB.

| Module | Hai cặp chức năng Business ↔ Customer                                                                                            | Ba KPI dự kiến                                                                 |
| ------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| RES    | RES01 Hỗ trợ chủ động và Ticket ↔ yêu cầu, bằng chứng, trao đổi. RES02 Phục hồi, chi phí và duyệt ↔ chọn phương án, theo dõi     | Cập nhật chủ động, cung cấp phương án thay thế, số lần liên hệ TB              |
| REL    | REL01 Kiểm chứng đơn ↔ kiểm tra và điều chỉnh. REL02 Quản lý chất lượng nhà bán ↔ xác nhận hoặc báo sai/thiếu                    | Giao đúng lần đầu, sai sót đơn, chi phí khắc phục                              |
| SEC    | SEC01 Chính sách và đồng ý dữ liệu ↔ xem mục đích và quản lý đồng ý. SEC02 Xác minh sự cố ↔ báo cáo, theo dõi                    | Truy cập đúng phạm vi được rà soát, số vi phạm xác minh, điểm cảm nhận an toàn |
| TIM    | TIM01 Hành trình, ETA và nguy cơ trễ ↔ theo dõi và ngày cần nhận. TIM02 Điều phối, so sánh giao nhận ↔ chọn hoặc đổi phương thức | Giao đúng hạn, độ lệch chuẩn thời gian giao, điểm phù hợp nhu cầu              |
| TA     | TA01 Kiểm duyệt kỹ thuật/thủ công, bản địa hóa ↔ xem nội dung đã duyệt. TA02 Quản lý trải nghiệm trực quan ↔ phản hồi hình ảnh   | Hình ảnh đạt chuẩn, bản địa hóa đạt chuẩn, điểm tính hữu hình                  |
| CS     | CS01 Khảo sát và thống kê 25 biến quan sát ↔ đánh giá. CS02 Phân loại và cải thiện ↔ gửi và theo dõi góp ý                       | CSAT, CES, điểm hài lòng tổng thể                                              |

KPI dùng mã `KPI_<module><số>` (ví dụ `KPI_RES01`), tách khỏi mã biến quan sát của bảng hỏi (ví dụ RES1). KPI dùng dữ liệu demo lưu trong DB và biểu thị rõ trường hợp thiếu mẫu. Mean và 25 biến quan sát thuộc phần khảo sát; bảng hỏi hiện tại là bảng hỏi minh họa có phiên bản `DEMO-2026-11`. Chỉ tiêu/ngưỡng quản trị tách khỏi dữ liệu nghiên cứu tham chiếu. Kết quả demo minh họa khả năng triển khai.

Phase 1 cung cấp cấu trúc, xác thực, API và UI đọc đơn. CrossCare không bao gồm bán hàng, thanh toán thật, vận tải thật, kết nối sàn, GPS trực tiếp, tối ưu tuyến, SOC, AI, nền tảng SaaS hoặc hạ tầng production phức tạp.
