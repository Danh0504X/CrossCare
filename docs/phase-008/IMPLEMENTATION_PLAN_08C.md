# Kế hoạch triển khai CrossCare Phase 08-C

Người dùng đã xác nhận hướng nguyên mẫu học thuật và duyệt LINK-07, NOTI-02, RES-02 và ADMIN-01. Checkpoint đầu phiên `ae619bb`. Giữ React, NestJS, MongoDB/Mongoose, hai portal, năm role, sáu module, 12 cặp chức năng và 18 KPI. [Báo cáo đối chiếu](PROJECT_REQUIREMENTS_REVIEW.md)

1. **TIM → CS và thông báo.** Tận dụng điều kiện `DELIVERED` và unique index phản hồi theo ngữ cảnh. Ghi lời mời trong cùng transaction với mốc giao thành công nếu khảo sát đang mở. Thêm đường dẫn đến đơn trong khảo sát và thao tác đánh dấu tất cả đã đọc theo người nhận. Kiểm thử chuyển trạng thái, gửi lại, phạm vi người nhận và khảo sát trùng.
2. **Các luồng LINK-07 và thông báo nội bộ.** Thứ tự được duyệt sau TIM → CS là TIM → RES, REL → RES, RES → REL, RES → CS, CS → cải thiện, rồi hoàn thiện phần NOTI-02 còn lại. Mỗi luồng bổ sung thông báo nội bộ theo quyền ngay khi triển khai. Kiểm tra trạng thái và định danh sự kiện trong transaction. Duy trì phân công và phê duyệt của con người. [Phê duyệt](../requirements/PHASE_08C_APPROVAL.md)
3. **Ảnh bằng chứng RES.** Dùng validator PNG/JPEG của TA, thêm metadata và lưu ảnh trong MongoDB. Kiểm tra quyền theo ticket khi tải lên và khi đọc. Kiểm thử tệp lỗi, quá hạn mức và truy cập chéo tài khoản.
4. **Quản trị và dữ liệu nền.** Bổ sung route/guard Admin tại API và UI, thực hiện tám nhóm dữ liệu theo phạm vi đã duyệt. Tận dụng KPI Targets và các thao tác nghiệp vụ hiện có. Kiểm tra tham chiếu, ngăn sửa trạng thái đơn qua CRUD, giữ lịch sử khi lưu trữ hoặc vô hiệu hóa. Chạy kiểm thử truy cập và hồi quy hai portal.
5. **Nghiệm thu.** Cập nhật traceability và Project Memory theo bằng chứng từng luồng. Rà các hướng dẫn vận hành cũ, chạy build, typecheck, lint, Jest và release MongoDB. ACAD-01 giữ PARTIAL cho đến khi có bảng hỏi chính thức. Dashboard, reset trên UI và hosting thuộc các bước sau.

## Đặc tả triển khai TIM → RES

| Hạng mục | Quy tắc |
| --- | --- |
| Kích hoạt | Đổi ETA, ngày cần nhận, trạng thái hoặc ETA do duyệt đổi phương thức. Lượt quét mỗi 60 giây kiểm tra đơn đang vận chuyển, kể cả khi không có cập nhật tay. |
| Đầu vào | ID đơn, trạng thái, ETA, ngày cần nhận, thời gian hiện tại, khách và nhân viên hỗ trợ được phân công. |
| Quy tắc | Đơn chưa giao có nguy cơ nếu ETA đã qua, ngày cần nhận đã qua, hoặc ETA sau ngày cần nhận. Khi hết nguy cơ hoặc đã giao, cảnh báo rời danh sách đang xử lý. |
| Hành động | Ghi cảnh báo và thông báo trong cùng transaction với thay đổi có liên quan. Người có quyền bấm tạo ticket từ cảnh báo. Không tự phê duyệt phương án. |
| Người nhận | Manager đang hoạt động, Support đang hoạt động được phân công đơn, và khách của đơn. Admin và Logistics không nhận sự kiện này mặc định. |
| Đầu ra | Cảnh báo hiện trong RES theo phạm vi đơn. Thông báo nội bộ dẫn đến cảnh báo. Ticket tạo từ cảnh báo giữ người phụ trách của đơn và xuất hiện trong danh sách ticket. |
| Chống trùng | Khóa ghi trên đơn và transaction serialize xử lý theo sự cố. Cập nhật lặp trong lúc còn nguy cơ giữ cùng cảnh báo. Nguy cơ xuất hiện lại khi ticket cũ còn mở dùng cùng hồ sơ và không gửi lại. |
| Thất bại | Transaction hoàn tác khi ghi không đầy đủ. Quét định kỳ ghi lỗi và thử lại ở lượt sau. Startup xác nhận topology MongoDB hỗ trợ transaction. |
| Nghiệm thu | Kiểm tra an toàn và quá hạn, sai phạm vi, đồng thời, gửi lại, đóng khi giao, thông báo đúng người, mở và chuyển từ UI, ticket sau restart và 18 KPI. |

KPI-02 là P0 và cần hoàn thành trước nghiệm thu 08-D. Ưu tiên trường cam kết giao ban đầu trong 08-C sau khi xác định điểm ghi dữ liệu, cùng với dữ liệu sự cố dùng để đo. [Đối chiếu định nghĩa](../requirements/KPI_DEFINITION_ALIGNMENT.md)
