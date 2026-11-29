# SESSION-027 · Quản lý tài khoản riêng cho Admin

Ngày 2026-11-29, Asia/Saigon. HEAD `becdcd1` đã xác minh. SESSION-021 đến SESSION-026 có sẵn trong working tree và index trống lúc bắt đầu.

- Bổ sung API và route Admin-only cho Users. Tạo, xem, tìm theo tên/email, lọc theo vai trò/trạng thái, sửa thông tin, đổi vai trò khi hợp lệ, kích hoạt và vô hiệu hóa. Tài khoản Customer tạo kèm hồ sơ. Không trả hash. Gửi thông báo quản trị cho các Admin đang hoạt động khác khi tạo tài khoản hoặc đổi vai trò/trạng thái.
- Giữ liên kết nghiệp vụ và chặn đổi vai trò nếu hồ sơ còn liên kết cần vai trò cũ. Có bảo vệ tự vô hiệu hóa và luồng ghi đồng thời tránh mất Admin cuối cùng. Cơ chế xác thực hiện hành tiếp tục đọc lại quyền ở mỗi request.
- Build, typecheck, lint, diff check, Jest 22/22 và release Edge đạt. Edge xác minh Manager không có đường vào, Admin tạo/lọc/vô hiệu hóa, dữ liệu còn sau restart và hồi quy đủ 18 KPI.
- ADMIN-01 mới hoàn tất nhóm Users, chưa đóng toàn mục. Tiếp tục quản trị dữ liệu nền và rà quyền nghiệp vụ Admin/Manager. Không stage, commit hay push.
