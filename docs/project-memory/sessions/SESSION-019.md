# SESSION-019 · Cảnh báo giao trễ TIM → RES

Ngày 2026-11-29, Asia/Saigon. HEAD xác minh `ae619bb`; mã và tài liệu SESSION-018 vẫn ở working tree. Người dùng tự stage và commit. Phạm vi phiên là TIM → RES, thông báo đi kèm và KPI-02.

- MongoDB local trả `setName=crosscareLocal` và `isWritablePrimary=true`. Các thay đổi ETA, ngày cần nhận, trạng thái và duyệt đổi phương thức dùng transaction. Timer quét đơn đang vận chuyển mỗi 60 giây. Cảnh báo dùng cùng quy tắc với `lateRisk` của TIM.
- Manager và Support phụ trách nhận cảnh báo nội bộ, khách nhận thông báo chủ động đơn của mình. RES cho phép chuyển cảnh báo đang hoạt động thành ticket và trả về cùng ticket khi gửi lại. Cảnh báo hết nguy cơ hoặc đã giao rời danh sách. Nếu nguy cơ trở lại và ticket còn mở, dùng lại hồ sơ hiện có.
- Build, typecheck, lint, Jest 16/16 và release Edge PASSED. Jest kiểm tra quyền, đơn chưa quá hạn, quét và chuyển đồng thời, lặp và đóng cảnh báo. Edge kiểm tra từ thông báo đến tạo ticket, đọc lại ticket sau restart, hồi quy TIM → CS và cả 18 KPI. Lượt Jest đầu thất bại do tài khoản khách thứ hai đã bị tắt trong một bài trước đó. Đã thiết lập trạng thái fixture riêng trước bài mới và chạy lại đạt.
- KPI-02 OPEN, ưu tiên P0, hạn trước nghiệm thu 08-D. Có bảng đối chiếu công thức và tác động dữ liệu demo. Cột cam kết giao ban đầu và công thức KPI chưa được thay đổi trong phiên. Tiếp theo là REL → RES cùng thông báo tương ứng. [Kế hoạch](../../phase-008/IMPLEMENTATION_PLAN_08C.md) · [KPI-02](../../requirements/KPI_DEFINITION_ALIGNMENT.md)
