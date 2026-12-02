# Project State

SESSION-045 (`bc30125`) thêm nhạc nền của 9.6 với nút ở header, và tiếng thao tác luôn bật từ lần bấm đầu tiên. Lint, build và `verify-academy` đều PASSED. [SESSION-045](sessions/SESSION-045.md)

Academy V2 đã có checkpoint `97123f0` (SESSION-044) và đang chờ người dùng review. Ứng dụng hiện hành chỉ có frontend: hồ sơ ba giai đoạn chấm giống demo 9.6, bài chuyên sâu theo demo 2.0, trang Kết quả và CSV dùng chung một nguồn số liệu, bảng xếp hạng chỉ trong phiên. Build, lint và `verify-academy` đều PASSED. [Phụ lục](../final-report/11_ACADEMY_FRONTEND_ADDENDUM.md) · [SESSION-044](sessions/SESSION-044.md)

Kiểm toán tại `570e6e8`: local **READY WITH LIMITATIONS**, Jest 28/28 và Release Edge đạt. Hosted BLOCKED và reset/restore chưa diễn tập lại. [Bộ hồ sơ](../final-report/00_README.md)

- Admin có API xóa tài khoản không có dữ liệu nghiệp vụ. Năm tài khoản demo được seed tạo lại từ hash cố định; trang đăng nhập hiển thị email và mật khẩu. Atlas demo đã được seed nền lại. [SESSION-038](sessions/SESSION-038.md)

- Phase 08-E bổ sung Reset Demo tại Dữ liệu nền cho Admin và xử lý định dạng ô ngày. Thiết lập split deploy Render/Vercel đã sẵn sàng cho nhà vận hành nhập. [SESSION-034](sessions/SESSION-034.md)

- Người dùng nghiệm thu Phase 08-D vòng 2 và xác nhận bắt đầu 08-E. DEMO-03 có lệnh tạo snapshot và tạo bản demo mới trên MongoDB local. [SESSION-033](sessions/SESSION-033.md)

- Phase 08-D vòng 2 được triển khai trong SESSION-032. Các thay đổi gồm biểu mẫu thu gọn, xác nhận thao tác, thông báo có phân trang, giữ dữ liệu khi lỗi làm mới và lịch sử khảo sát có hồ sơ liên quan. UX-01 đã được người dùng nghiệm thu trong phiên kế tiếp. KPI-02 ở mức demo. [Nhật ký](sessions/SESSION-032.md)

- Persistence dùng MongoDB/Mongoose. Hai portal dùng cùng API. Môi trường phát triển có thể dùng local replica set hoặc Atlas qua `MONGO_URL` với database path. Kết nối Atlas local đã được kiểm tra; Render/Vercel chưa triển khai thật. [Runbook](../operations/DEPLOYMENT.md)
- Root `npm run dev` khởi chạy frontend; backend chạy riêng bằng `npm run dev -w backend`. [SESSION-028](sessions/SESSION-028.md)

- CrossCare hoàn thành bảy phase trong phạm vi nguyên mẫu local. Phase 8 đang thực hiện theo kế hoạch khắc phục người dùng đã duyệt (08-B → 08-E).
- 08-A (SESSION-008) đánh giá toàn hệ thống. 08-B (SESSION-009) hoàn tất phần học thuật: bảng hỏi minh họa có nhãn và phiên bản, câu trả lời lưu theo mã biến, mã KPI `KPI_…` tách khỏi mã biến, KPI không phụ thuộc vị trí câu hỏi. Build, typecheck, lint, Jest 15/15 và test phát hành PASSED. Checkpoint 08-B: `d94711b`.
- Phase 08-C đã triển khai LINK-07, NOTI-02, RES-02 và ADMIN-01 (tài khoản SESSION-027; dữ liệu nền và tách quyền Admin/Manager SESSION-029). KPI-02 PARTIAL (SESSION-030), tạm dừng ở mức demo theo yêu cầu người dùng. UX-01 đang thực hiện; vòng 1 xong ở SESSION-031. [Kế hoạch](../phase-008/IMPLEMENTATION_PLAN_08C.md)
- [Báo cáo Phase 08](../phase-008/PHASE_008_REPORT.md), [Đối chiếu học thuật](../phase-008/ACADEMIC_ALIGNMENT.md), [SESSION-009](sessions/SESSION-009.md) và [COMMIT_HISTORY](COMMIT_HISTORY.md).
