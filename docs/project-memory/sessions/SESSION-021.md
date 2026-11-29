# SESSION-021 · Liên thông REL đến RES

Ngày 2026-11-29, Asia/Saigon. HEAD `becdcd1` chứa SESSION-018 và SESSION-019. Working tree và index đầu phiên sạch. Phạm vi chỉ REL → RES và các thông báo liên quan.

- Kiểm chứng trước giao lưu lịch sử, trường sai lệch và trạng thái cảnh báo. Manager và CSKH được giao nhận đường dẫn kiểm chứng. Logistics được giao chỉ nhận trạng thái chưa đủ điều kiện bàn giao. Người có quyền có thể mở ticket từ cảnh báo. TIM giữ chặn đến lúc kiểm chứng lại hợp lệ.
- Báo sai/thiếu sau giao lưu `PENDING`, tạo hoặc liên kết ticket và chuyển nguyên ghi chú. Thông báo đến khách, Manager và CSKH phụ trách ticket. Khóa ghi trên đơn trong transaction bảo đảm yêu cầu lặp hoặc đồng thời trả cùng ticket. Áp dụng quy tắc một kết quả nhận hàng cho mỗi đơn. Báo cáo và cảnh báo trước giao không dùng chung định danh.
- KPI-02 OPEN và ACAD-01 PARTIAL. Chỉ báo cáo sai/thiếu đã xác minh mới vào thống kê sai sót. Chi phí yêu cầu ticket trùng với liên kết báo cáo, còn kết luận `VERIFIED` hoặc `DISMISSED` sẽ được ghi ở RES → REL. Không cập nhật suy diễn cho dữ liệu cũ.
- Build, typecheck, lint, Jest 17/17 và release trên Edge đạt. Lượt Edge dùng bộ chọn nhãn của trường kết quả nhận hàng bị timeout. Sau khi đổi bộ chọn theo tên trường, release xác minh liên kết đúng đơn kiểm chứng và ticket, giữ nguyên nội dung, dữ liệu sau restart, TIM → RES, TIM → CS và đủ 18 KPI.
