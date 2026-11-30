# SESSION-033 · Phase 08-E DEMO-03 local

Ngày 2026-11-30, Asia/Saigon. Người dùng nghiệm thu 08-D vòng 2 và xác nhận tiếp tục 08-E. HEAD ban đầu là `ab076ef`. Bản thay đổi 08-D đang ở working tree theo yêu cầu người dùng tự commit.

## Triển khai

- `demo:snapshot` tạo snapshot trên replica set local từ fixture nghiệp vụ. Snapshot được đánh dấu sẵn sàng sau khi seed hoàn tất.
- `demo:reset` kiểm tra tên và phiên bản snapshot, tạo database mới có tên riêng, lập chỉ mục và sao chép dữ liệu trong transaction. Snapshot, bản demo trước và cấu hình backend được giữ lại.
- Fixture mới có kiểm chứng trước khi giao và mốc giao hàng cho CC-1002, DEMO-701 và DEMO-702.
- Runbook mô tả cách đổi URI backend sang bản mới và quay lại URL đã dùng. [Hướng dẫn](../../operations/DEPLOYMENT.md#reset-demo-local-từ-snapshot)

## Kiểm tra

- Snapshot local đã tạo và phục hồi hai lần. Kiểm tra tài liệu và chỉ mục khớp ở 26 collection. Ba đơn đã giao có mốc giao trùng `deliveredAt` và kiểm chứng không muộn hơn mốc giao. Transaction thử ghi có thể quan sát trên bản chạy thứ nhất, còn snapshot và bản thứ hai giữ dữ liệu ban đầu. Transaction thử đã hủy.
- CLI từ chối chạy khi `NODE_ENV=production` và từ chối tên database demo hoạt động làm nguồn reset.
- Backend trên một bản phục hồi trả health thành công. Đăng nhập được cả năm vai trò. Admin và Manager thấy đủ 18 KPI có giá trị, các vai trò còn lại bị từ chối truy cập báo cáo KPI.
- Typecheck, ESLint, Prettier cho mã mới và nhật ký, build, Jest 25/25, Release Test Edge và `git diff --check` đều PASSED.

## Giới hạn

DEMO-03 ở PARTIAL. Reset local dành cho người có quyền truy cập môi trường MongoDB. Thao tác Reset trong cổng quản trị và luồng chuyển backend sang bản mới từ giao diện còn mở. Kiểm thử dùng các database local mới tạo, với cấu hình backend của người dùng được giữ nguyên.

## Git

Giữ thay đổi đã có của SESSION-032. Commit draft có mục riêng cho SESSION-033. HEAD chưa thay đổi.
