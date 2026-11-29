# SESSION-025 · Hoàn thiện thông báo nghiệp vụ

Ngày 2026-11-29, Asia/Saigon. HEAD `becdcd1` đã xác minh. Các thay đổi SESSION-021 đến SESSION-024 có sẵn trong working tree, index trống.

- Hoàn thiện thông báo ticket mới, phân công, tin nhắn, bằng chứng văn bản, phương án chờ duyệt và quyết định của khách, yêu cầu giao nhận và sự cố an toàn. Thêm liên kết đến đúng đơn, ticket hoặc báo cáo theo quyền. Các trạng thái thay đổi và thông báo được ghi cùng transaction.
- Tổng số chưa đọc tính trên MongoDB theo người nhận. Danh sách giữ 50 mục gần nhất. Đánh dấu tất cả bao gồm mục cũ hơn. Admin không nhận broadcast nghiệp vụ. Ảnh bằng chứng và quản trị nối sự kiện khi triển khai RES-02 và ADMIN-01.
- Build, typecheck, lint, diff check, Jest 20/20 và release Edge đạt. Edge ban đầu timeout do kiểm tra nút mở khi hộp thoại còn mở. Sau khi chỉnh bài kiểm thử để đợi đánh dấu xong và đóng hộp thoại, release đạt, gồm điều hướng SEC, sáu luồng và 18 KPI sau restart.
- NOTI-02 và LINK-07 VERIFIED theo phạm vi hiện hành. Tiếp theo RES-02. Không stage, commit hay push.
