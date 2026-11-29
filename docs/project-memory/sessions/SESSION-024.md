# SESSION-024 · Phản hồi CS đến nhiệm vụ cải thiện

Ngày 2026-11-29, Asia/Saigon. HEAD đã xác minh `becdcd1`. Các thay đổi SESSION-021 đến SESSION-023 đang ở working tree.

- Khảo sát có hài lòng 1–2/5 hoặc sau hỗ trợ có mức dễ xử lý 1–2/5 tạo mục cần xem xét, giữ ID câu trả lời. Khách cũng có thể chủ động đánh dấu góp ý. Đưa mục chưa hoàn tất vào bộ lọc cần xem xét.
- Gửi thông báo trong transaction cho Manager và CSKH phụ trách đơn nếu có. Góp ý chung chỉ báo Manager. Giữ quy trình phân loại, tạo nhiệm vụ và lưu kết quả do nhân viên thực hiện. Ngưỡng vận hành áp dụng cho dữ liệu mới.
- Build, typecheck, lint, diff check, Jest 19/19 và release Edge đạt. Jest xác minh điểm thấp, người nhận có/không có đơn, gửi đồng thời và phân quyền. Edge từ khảo sát đến thông báo, phân loại và hoàn tất nhiệm vụ, kiểm tra sau restart và đủ 18 KPI.
- Đã kiểm chứng sáu luồng LINK-07. Bước tiếp theo là các sự kiện và số chưa đọc của NOTI-02. KPI-02 OPEN, ACAD-01 PARTIAL. Không stage, commit hay push.
