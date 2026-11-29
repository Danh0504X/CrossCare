# SESSION-026 · Ảnh bằng chứng trong ticket RES

Ngày 2026-11-29, Asia/Saigon. HEAD `becdcd1` đã xác minh. Các thay đổi SESSION-021 đến SESSION-025 đã có trong working tree. Index trống.

- Ticket nhận một ảnh PNG/JPEG trên mỗi tin nhắn ảnh, tối đa 2 MiB và 4096 px mỗi chiều, dùng bộ kiểm tra định dạng từ TA. Lưu binary trên tin nhắn MongoDB và chỉ chiếu MIME ở danh sách. API đọc ảnh yêu cầu đúng ticket, quyền khách hoặc nhân viên có quyền, `no-store` và `nosniff`.
- Customer và nhân viên gửi ảnh trong hội thoại. Thông báo ảnh theo quy tắc người nhận hiện có. Không nhận ảnh mới ở ticket hoàn tất. Ảnh đã có vẫn đọc được theo quyền. TA và RES dùng chung component đọc ảnh có xác thực.
- Build, lint, typecheck, diff check, Jest 21/21 và Edge release đạt. Kiểm tra tệp đúng 2 MiB, quá ngưỡng, tải không có quyền, giả định dạng và ghép sai ticket. Kiểm thử biên ban đầu trả 400 cho một tệp quá ngưỡng, đã chuẩn hóa HTTP 413 và chạy lại đạt. Edge tải PNG từ khách, JPEG từ nhân viên, đọc cả hai sau MongoDB restart của backend và hồi quy 18 KPI.
- RES-02 VERIFIED. Tiếp theo là ADMIN-01. Không stage, commit hay push.
