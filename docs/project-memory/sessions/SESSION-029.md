# SESSION-029 · ADMIN-01 dữ liệu nền và tách quyền Admin/Manager

Ngày 2026-11-30, Asia/Saigon. Bắt đầu tại HEAD `29c3aa7` (chứa SESSION-021 đến SESSION-027). Working tree có thay đổi chưa commit của SESSION-028 (root `dev`, `vercel.json`, runbook deploy và Project Memory).

## Hoàn tất

### Dữ liệu nền

- Thêm `AdminDataModule` với API `admin/*` chỉ dành cho Admin: nhà bán, sản phẩm, khách hàng, nhân sự CSKH/vận chuyển, đơn hàng và phương thức giao nhận. Thêm trang `/business/admin/data` và mục điều hướng "Dữ liệu nền".
- Nhà bán và sản phẩm lưu trữ bằng `isActive`, không xóa. Sản phẩm đã có đơn giữ SKU và nhà bán. Nhà bán hoặc sản phẩm ngừng hoạt động không dùng được cho đơn mới.
- Đơn tạo mới ở `CONFIRMED` kèm mốc hành trình, ETA theo phương thức và thông báo cho khách cùng người được phân công. CRUD không nhận trường trạng thái; đơn đã giao không sửa; đơn có lịch sử REL/RES/TIM chỉ đổi người phụ trách.
- Phương thức giao nhận chuyển từ hằng số TIM sang collection `shippingOption` với mặc định cũ. TIM đọc cấu hình, ẩn và chặn phương thức tạm ngừng. Seed tạo ba bản ghi mặc định.
- Khách hàng và đối tác vận chuyển hiển thị theo tài khoản; tạo và vô hiệu hóa tiếp tục ở Quản lý tài khoản. Ngưỡng KPI dẫn đến Báo cáo KPI.

### Tách quyền (ADR-034)

- Người dùng giao agent chọn phương án. Admin: tài khoản, dữ liệu nền, cấu hình hệ thống (mở/đóng khảo sát, công bố chính sách SEC, phiên bản giao diện TA, ngưỡng KPI, giao nhận) và đọc toàn bộ module. Manager cùng CSKH/Logistics: phê duyệt và xử lý hồ sơ RES, REL, TIM, SEC, TA, CS.
- Guard API cập nhật trong sáu module và KPI. UI dùng helper `isOperator`, ẩn thao tác ngoài quyền, và hiển thị ghi chú giám sát cho Admin trên module nghiệp vụ.
- Cập nhật README và ma trận quyền trong [kế hoạch 08-C](../../phase-008/IMPLEMENTATION_PLAN_08C.md#tách-quyền-nghiệp-vụ-adminmanager).

## Kiểm tra

| Check | Result | Evidence |
| --- | --- | --- |
| Typecheck frontend/backend | PASSED | `npm run typecheck` |
| Lint | PASSED | `npm run lint` |
| Prettier | PASSED | `prettier --check` trên backend, frontend, scripts |
| Build | PASSED | Frontend build bằng PowerShell (KI-011), backend `tsc` |
| Jest | PASSED | 24/24, gồm test dữ liệu nền và test "Admin oversees business modules read-only while Manager keeps approvals"; năm test cũ chuyển thao tác cấu hình sang Admin và thêm kiểm tra Manager 403 |
| Release Edge | PASSED | `npm run test:release`: Manager không vào dữ liệu nền, Admin tạo đơn từ UI, RES của Admin không có thao tác, Manager 403 khi chỉnh ngưỡng, dữ liệu còn sau restart, 18 KPI |
| `git diff --check` | PASSED | Không lỗi whitespace |

## Giới hạn

- Danh sách dữ liệu nền tải toàn bộ bản ghi demo, chưa phân trang.
- Sản phẩm ngừng bán vẫn hiển thị trong TA theo trạng thái nội dung hiện có.
- Đổi CSKH của đơn không tự chuyển ticket đã phân công; phân công ticket vẫn qua RES.
- Quyền khai báo tĩnh theo vai trò; không có permission engine (đúng phạm vi §5).

## Git

Người dùng xác nhận commit trong phiên (ADR-032). SESSION-028 commit riêng tại `f43bec7`, chỉ gồm phần SESSION-028 của các tệp Project Memory dùng chung. ADMIN-01 commit sau đó; commit tại `2871ed1`, đã xác minh bằng `git log` và ghi vào [COMMIT_HISTORY](../COMMIT_HISTORY.md). Không push.
