# SESSION-034 · Reset Demo quản trị và bàn giao triển khai

Ngày 2026-11-30, Asia/Saigon. Người dùng yêu cầu hoàn tất phần việc còn lại trừ KPI và ACAD, tạo commit local và cung cấp cấu hình Render/Vercel.

- Reset Demo trong Dữ liệu nền chỉ dành cho Admin. Frontend xác nhận trước khi ghi. Backend chỉ nhận nguồn snapshot đã bật trong môi trường demo, tạo database riêng và trả tên database để người vận hành kích hoạt.
- Chuẩn hóa ô nhập ngày `dd/mm/yyyy` và kiểm tra ngày có thật. API tiếp tục nhận ISO; kỳ báo cáo và công thức KPI giữ nguyên.
- Chuẩn bị lệnh và biến môi trường deploy split ở [runbook](../../operations/DEPLOYMENT.md#tách-frontend-vercel-và-backend-render). Kiểm thử hosting thật cần URL của hai dịch vụ sau khi deploy.

## Kết quả

- PASSED: typecheck, ESLint, Prettier cho mã và runbook đã sửa, build, Jest 25/25, Release Test Edge và `git diff --check`.
- PASSED: Edge xác minh Manager bị từ chối Reset, Admin nhìn thấy trạng thái chưa cấu hình, có thể hủy hoặc xác nhận khi bật snapshot. Bản tạo qua giao diện có dữ liệu đơn, hành trình, kiểm chứng, tài khoản và khảo sát khớp snapshot.
- PASSED: kiểm tra 31/02 không hợp lệ và 28/02 hợp lệ, tiếp tục tạo đơn qua biểu mẫu. Luồng ngày giữ múi giờ Việt Nam ở API.
- PASSED: build frontend riêng với `VITE_API_URL` mẫu, kiểm tra URL có trong bundle. NOT_RUN: kiểm tra Render, Vercel và Atlas trên môi trường đã deploy.

## Git

Gộp thay đổi đã duyệt của SESSION-032 và SESSION-033 cùng SESSION-034 vào checkpoint local theo yêu cầu người dùng. Hash được đối chiếu sau khi tạo commit.
