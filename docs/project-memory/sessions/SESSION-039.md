# SESSION-039 · Kiểm tra độ trễ đăng nhập

Ngày 2026-12-01, Asia/Saigon. Phạm vi là chẩn đoán đăng nhập trong Phase 08-E. Xác minh checkpoint trước phiên `3148fae` bằng Git; working tree và index ban đầu sạch.

- `POST /api/auth/login` tra tài khoản đang hoạt động theo email, xác minh scrypt và cấp JWT. Sau đó frontend chờ `GET /api/auth/me`, truy vấn tài khoản đang hoạt động theo ID, trước khi chuyển portal. Schema khai báo chỉ mục unique cho email và ID.
- Đo riêng scrypt trên máy làm việc, 5 lượt: 59, 52, 50, 70 và 46 ms. Đây là số đo cục bộ của hàm xác minh, chưa gồm API hay Atlas.
- Nếu dịch vụ dùng Render Free, lần gọi đầu sau 15 phút không có lưu lượng có thể chờ khoảng một phút để backend khởi động. Giả thuyết này cần xác minh trên bản deploy. [Tài liệu Render](https://render.com/docs/free#spinning-down-on-idle)
- Đo API local BLOCKED: cổng 3000 từ chối kết nối. Đo hosted BLOCKED: chưa có URL bản deploy. Khi có URL, so sánh thời gian `OPTIONS`, `POST /api/auth/login`, `GET /api/auth/me` và request dữ liệu portal giữa lần đầu và lần đăng nhập lại ngay sau đó.
- Build, lint và suite runtime NOT_RUN vì phiên chỉ rà soát và cập nhật tài liệu.
