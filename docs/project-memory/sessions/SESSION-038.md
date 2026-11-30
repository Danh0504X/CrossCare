# SESSION-038 · Xóa tài khoản và tài khoản demo cố định

Ngày 2026-11-30, Asia/Saigon. Người dùng yêu cầu thêm tính năng xóa tài khoản cho Admin ở backend, xóa các tài khoản demo hiện có và tạo lại với mật khẩu hash sẵn trong mã, và trang đăng nhập hiển thị cả email lẫn mật khẩu demo.

## Thay đổi

- `DELETE /api/admin/users/:id` (chỉ Admin, trả 204). Không xóa chính mình (409). Tài khoản có đơn, ticket, tin nhắn, đồng thuận, sự cố, phản hồi, khảo sát, rà soát quyền hoặc duyệt phản ánh nhận hàng trả 409 và giữ nguyên; dùng vô hiệu hóa. Thông báo gửi tới tài khoản và hồ sơ khách hàng trống bị xóa cùng. Admin khác nhận thông báo.
- Repository có `deleteMany`, từ chối bộ lọc rỗng.
- `backend/seed/demo-password-hashes.ts` chứa hash scrypt tính sẵn. Seed nền xóa và tạo lại năm tài khoản demo với ID cố định (ADR-037). Frontend không import file hash.
- Trang đăng nhập có bảng tài khoản demo (vai trò, email, mật khẩu; bấm để điền). Ô mật khẩu hiện chữ khi đang chứa mật khẩu demo của tài khoản đã chọn.
- `scripts/setup-demo.mjs` in kèm mật khẩu; runbook Atlas cập nhật.

## Database demo

Kiểm tra chỉ đọc cho thấy Atlas `crosscare_demo` có 26 collection nhưng đều trống, nên không còn tài khoản demo cũ để xóa. Đã chạy `db:seed` với `ALLOW_DEMO_SEED=true`: năm tài khoản đúng hash cố định, đăng nhập được, có 1 hồ sơ khách hàng và 3 đơn nền. Chưa chạy `db:seed:demo`.

## Kiểm tra

Typecheck, ESLint, Prettier, build backend/frontend, Jest 28/28 và Edge Release Test PASSED trên database kiểm thử local riêng. Ảnh trang đăng nhập 1280px và 375px không tràn ngang.

## Giới hạn

Chưa có nút xóa trong giao diện Tài khoản. Bản hosted cần deploy lại.
