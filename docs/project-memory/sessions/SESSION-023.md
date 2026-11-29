# SESSION-023 · Lời mời khảo sát RES đến CS

Ngày 2026-11-29, Asia/Saigon. HEAD đã xác minh là `becdcd1`. Các thay đổi của SESSION-021 và SESSION-022 ở working tree, index sạch khi bắt đầu.

- Chuyển trạng thái hoàn tất RES và ghi thông báo trong một transaction. Nếu khảo sát SUPPORT mở, thông báo dành cho khách của đơn chứa liên kết đến đúng hồ sơ. Nếu đóng, khách vẫn nhận thông báo hoàn tất. Giữ quy tắc quyền và unique index của CS.
- Build, typecheck, lint, diff check, Jest 19/19 và release Edge đạt. Jest kiểm tra ticket chưa đủ điều kiện, sai quyền, gửi đồng thời và khảo sát đóng. Edge mở đúng hồ sơ, gửi đánh giá và xác minh lời mời cùng câu trả lời còn sau restart. Bộ release hồi quy các luồng trước và 18 KPI.
- LINK-07 và NOTI-02 vẫn mở. KPI-02 OPEN, ACAD-01 PARTIAL. Bước tiếp theo là CS → cải thiện và thông báo nội bộ theo người phụ trách. Không stage, commit hay push.
