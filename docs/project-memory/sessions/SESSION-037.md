# SESSION-037 · Mật khẩu demo theo vai trò

Ngày 2026-11-30, Asia/Saigon. Người dùng yêu cầu chọn vai trò tự điền mật khẩu demo, bỏ phụ thuộc biến môi trường mật khẩu, commit và push.

- Bảng mật khẩu công khai của năm vai trò dùng chung giữa màn hình đăng nhập và seed. MongoDB lưu hash. Seed đối chiếu ID, email và vai trò trước khi đồng bộ hash của tài khoản mẫu đã có.
- Edge kiểm tra giá trị tự điền trước khi đăng nhập. Jest có bài kiểm tra thay hash cũ và giữ tài khoản tự tạo.
- Cần chạy seed nền có chủ đích trên đúng Atlas demo để cập nhật hash đang dùng. [Runbook](../../operations/DEPLOYMENT.md#đồng-bộ-tài-khoản-demo-trên-atlas)

Typecheck, ESLint, build, Edge Release Test và Jest 26/26 đạt trên database kiểm thử riêng.
