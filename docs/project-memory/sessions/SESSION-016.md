# SESSION-016 · Tự điền mật khẩu demo

Ngày 2026-11-29, Asia/Saigon. HEAD đầu phiên đã xác minh là `b58ff97`. Phạm vi Phase 08 là đăng nhập demo học thuật.

- Frontend Vite dev dùng chung mật khẩu demo cố định với seed. Bản build có thể bật bằng `VITE_DEMO_AUTOFILL=true`.
- Seed dùng scrypt và cập nhật hash của năm bản ghi khớp ID, email và vai trò trên database demo local mặc định. Seed các database khác vẫn đọc `DEMO_PASSWORD`.
- Typecheck, lint, build, Prettier cho các tệp mã thay đổi, Jest 15/15 và `demo:setup` trên MongoDB local đều đạt. Edge kiểm tra tự điền và đăng nhập thành công cả năm vai trò ở viewport 390×844.
