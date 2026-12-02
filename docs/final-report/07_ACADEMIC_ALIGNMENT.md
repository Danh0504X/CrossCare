# Đối chiếu học thuật và KPI hiện hành

| Thành phần | Vấn đề quản trị | Hiện thực hóa | Bằng chứng | Giá trị và giới hạn |
| --- | --- | --- | --- | --- |
| Responsiveness | Phản ứng chậm | Cảnh báo, hỗ trợ, phục hồi | V03, V05 | Thấy vấn đề sớm và có điểm theo dõi; chi phí minh họa |
| Reliability | Đóng gói sai, khó xác minh | Kiểm chứng và phản ánh nhận hàng | V04, V05 | Phân biệt sai lệch và xác nhận; dữ liệu đơn mô phỏng |
| Security | Khó hiểu mục đích sử dụng dữ liệu | Đồng ý theo phiên bản, báo sự cố | V07 | Có dấu vết lựa chọn và xử lý; phạm vi nghiệp vụ quyền riêng tư |
| Timeliness | ETA và nhu cầu không khớp | Ghi hành trình và đổi cách giao | V03, V06 | So sánh nhu cầu và chi phí; mốc mô phỏng |
| Tangibles | Hình ảnh, mô tả thiếu chuẩn | Kiểm tra ảnh và duyệt tiếng Việt | V08 | Có kiểm soát trước công bố; duyệt bằng người |
| Customer Satisfaction | Phản hồi khó chuyển thành hành động | Lời mời, khảo sát và nhiệm vụ | V09 | Theo dõi cải thiện; chưa có bằng chứng tác động thực nghiệm |

Căn cứ đối chiếu là Product Scope, tài liệu thiết kế học thuật trong repo, questionnaire.ts và kiểm thử hiện hành. Chưa xác định được chương hàm ý quản trị hoặc bảng hỏi nghiên cứu chính thức trong workspace. Do đó chỉ kết luận chức năng hiện thực hóa giải pháp ở mức nguyên mẫu. Bảng hỏi chất lượng có 25 mục minh họa. Mã biến quan sát như SEC1 và TIM2 nhận diện mục hỏi; mã KPI_SEC03 hay KPI_TIM03 là chỉ tiêu quản trị. Không suy ra hệ số nghiên cứu, hiệu quả kinh doanh hoặc mức tăng hài lòng từ dữ liệu fixture. [Đối chiếu Phase 08](../phase-008/ACADEMIC_ALIGNMENT.md)

## Đọc báo cáo
Admin/Quản lý mở **Báo cáo KPI**, chọn kỳ và xem giá trị, cỡ mẫu, ngưỡng và diễn giải. Chỉ Admin lưu ngưỡng. Fixture showcase trong lần chạy release có đủ mẫu ở kỳ mặc định. Với kỳ khác, thiếu bản ghi đủ điều kiện thì báo **Chưa đủ dữ liệu**. Các chỉ tiêu đều đọc từ bản ghi nội bộ, trong demo các đơn, sự kiện và mẫu khảo sát được dựng. Trường cam kết, thời điểm phát hiện hoặc tuyến bị thiếu ở dữ liệu cũ có thể làm giảm mẫu.

Báo cáo có **Tải CSV** cho phần đang lọc. Tệp tải về chưa được kiểm chứng trong phiên. Mục **Lưu lượt rà soát** ghi thêm dữ liệu nguồn của KPI_SEC01.

| Mã | Công thức triển khai và nguồn đo |
| --- | --- |
| KPI_RES01 | Đơn nguy cơ đã thông báo chủ động / đơn phát hiện nguy cơ trong kỳ. |
| KPI_RES02 | Sự cố đủ điều kiện có phương án đã duyệt, được chọn hoặc bị từ chối / sự cố đủ điều kiện mở trong kỳ. |
| KPI_RES03 | Lượt liên hệ khách / hồ sơ hoàn tất; chuỗi tin khách trước khi nhân viên trả lời tính một lượt. |
| KPI_REL01 | Kết quả giao đúng lần đầu / kết quả thực nhận xác định; phản ánh chưa xác minh đứng ngoài mẫu. |
| KPI_REL02 | Kết quả sai/thiếu đã xác minh / kết quả thực nhận xác định. |
| KPI_REL03 | Trung bình chi phí phương án được khách nhận trên sự cố sai/thiếu đã xác minh, có hồ sơ liên kết hoàn tất. |
| KPI_SEC01 | Lượt rà soát đúng phạm vi / lượt rà soát ghi nhận. |
| KPI_SEC02 | Số sự cố đã xác minh trong các báo cáo đã kết luận trong kỳ. |
| KPI_SEC03 | Trung bình biến SEC1–SEC4. |
| KPI_TIM01 | Đơn giao vào hoặc trước ngày cam kết ban đầu theo giờ Việt Nam / đơn đã giao có cam kết ban đầu. |
| KPI_TIM02 | Độ lệch chuẩn tổng thể số ngày từ tạo đến giao theo tuyến; báo tuyến lớn nhất, mỗi tuyến cần từ hai đơn. |
| KPI_TIM03 | Điểm trung bình biến TIM2. |
| KPI_TA01 | Ảnh đạt 640 × 480 / các bản nội dung lưu trong kỳ. |
| KPI_TA02 | Bản nội dung bản địa hóa đạt / bản có kết quả bản địa hóa. |
| KPI_TA03 | Trung bình biến TA1–TA4. |
| KPI_CS01 | Điểm hài lòng trung bình của khảo sát sau hỗ trợ; CSAT được hiển thị riêng trong trang dịch vụ. |
| KPI_CS02 | Điểm trung bình về độ dễ xử lý sau hỗ trợ, 5 là dễ nhất. |
| KPI_CS03 | Trung bình câu hài lòng tổng thể trong khảo sát chất lượng đang dùng; chưa có CS1–CS4. |

[Công thức và ngưỡng](../../backend/src/shared/kpi/catalog.ts) · [Phép tính](../../backend/src/shared/kpi/kpi.module.ts) · [Kiểm chứng V12](06_FUNCTIONAL_VERIFICATION.md)
