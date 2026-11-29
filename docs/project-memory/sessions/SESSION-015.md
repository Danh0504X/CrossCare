# SESSION-015 · Chọn tài khoản demo khi đăng nhập

Ngày 2026-11-29, Asia/Saigon. HEAD đầu phiên đã xác minh là `969c6ed`. Phạm vi Phase 08 giới hạn ở màn hình đăng nhập demo.

- Hiển thị năm tài khoản seed theo vai trò và email. Chọn tài khoản sẽ điền email, xóa mật khẩu đang nhập và xóa lỗi đăng nhập cũ. Người dùng vẫn có thể nhập email thủ công và đăng nhập qua API hiện hành.
- Build frontend, lint và `git diff --check` đạt. Edge ở viewport 390×844 xác minh cả năm lựa chọn, nhập email thủ công và đăng nhập Customer vào portal. Bộ test backend NOT_RUN vì thay đổi chỉ ở frontend.
