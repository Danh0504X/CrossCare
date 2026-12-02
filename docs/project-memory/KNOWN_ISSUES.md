# Known Issues

SESSION-045:
- Nhạc nền lấy nguyên từ demo 9.6 nhưng không có metadata, nên chưa rõ nguồn gốc và giấy phép.
- Tiếng thao tác không tắt được, theo yêu cầu.

SESSION-044 (Academy V2) còn các giới hạn sau:
- Tiến độ chỉ lưu trên một trình duyệt. Bảng xếp hạng mất khi đóng tab, đúng theo yêu cầu.
- Dữ liệu chưa được chuyên gia thẩm định.
- Chưa thử với người học thật hay trình đọc màn hình.
- PDF/DOCX trong `docs/final-report/exports/` chưa dựng lại theo phụ lục Academy.
- Ở 1024 px, tên mục điều hướng dài xuống hai dòng.

SESSION-040 ghi nhận thiếu URL hiện hành để đo hosted, thiếu nút xóa tài khoản và chưa kiểm thử lại nhánh khôi phục. [Chi tiết](../final-report/08_LIMITATIONS_AND_BACKLOG.md)

SESSION-034: ISS-14 đã xử lý với định dạng nhập `dd/mm/yyyy`. KI-012 đã có thao tác Reset từ cổng Admin. Đổi database hoạt động cần cập nhật `MONGO_URL` và khởi động lại. DEP-02 chờ xác minh trên hosting thật. KPI-02 và ACAD-01 ở ngoài phạm vi phiên.

SESSION-033: Người dùng đã nghiệm thu 08-D. DEMO-03 đã có quy trình local tạo database mới từ snapshot và dữ liệu giao hàng nhất quán trên snapshot mới. Reset từ giao diện quản trị (KI-012/ISS-04) còn mở. ISS-14 và giới hạn KPI-02 tiếp tục được theo dõi.

SESSION-032: UX-01 chờ nghiệm thu. ISS-14 vẫn phụ thuộc cách Edge và hệ điều hành hiển thị trường ngày. KPI-02 vẫn PARTIAL theo phạm vi demo. Các định nghĩa chờ đặc tả hoặc duyệt quy tắc đo được theo dõi trong Backlog. [Nhật ký](sessions/SESSION-032.md)

SESSION-031: UX-01 vòng 1 xong; còn ISS-02, 14, 15 (form trong thẻ đơn), 16 (hộp xác nhận), 20, 21, 23. KPI-02 tạm dừng theo yêu cầu người dùng. Database demo cũ cần chạy lại `npm run demo:setup` để fixture có trường KPI.

SESSION-030: KPI-02 đổi công thức RES01–03, REL01–03, TIM01–02, CS01 và biến nguồn SEC03/TIM03/TA03. Database demo tạo trước phiên này không được ghi lùi: RES01, TIM01, TIM02 hiển thị N/A cho đến khi có dữ liệu mới hoặc Reset Demo (DEMO-03). Đơn tạo ở Dữ liệu nền bắt buộc có tuyến. CS03 tạm dùng điểm hài lòng tổng thể vì bảng hỏi minh họa không có CS1–CS4. Quy tắc đo chi tiết chờ người dùng duyệt.

SESSION-029: Dữ liệu nền dành riêng cho Admin. Danh sách tải toàn bộ bản ghi demo, chưa phân trang. Sản phẩm ngừng bán vẫn hiển thị trong TA theo trạng thái nội dung. Đổi CSKH của đơn không tự chuyển ticket đã phân công. Sau khi tách quyền (ADR-034), Admin chỉ đọc ở module nghiệp vụ; thao tác nghiệp vụ trong kịch bản demo phải dùng Manager hoặc vai trò vận hành, còn cấu hình phải dùng Admin. Quyền vẫn khai báo tĩnh theo vai trò, không có permission engine.

SESSION-027: Quản lý tài khoản đã tách riêng cho Admin. Các quyền nghiệp vụ Admin kế thừa hiện tại và CRUD độc lập cho Customers, Orders, Products, Sellers, Logistics Partners, Shipping Options và KPI Targets còn thuộc ADMIN-01. Bộ lọc danh sách tài khoản chạy trên dữ liệu demo đã tải.

SESSION-026: Ảnh bằng chứng dùng kiểm tra loại tệp và kích thước theo header của bộ kiểm tra TA. Mỗi tin nhắn ảnh nhận một tệp. Ticket đã hoàn tất vẫn xem được ảnh trong quyền hiện hành, nhưng không nhận ảnh mới.

SESSION-025: Tổng số chưa đọc đã bao gồm cả các mục vượt ngoài 50 thông báo gần nhất. Danh sách chưa có phân trang lịch sử. Bằng chứng dạng ảnh sẽ phát sinh thông báo khi thực hiện RES-02. Sự kiện quản trị Admin thuộc ADMIN-01.

SESSION-024: Ưu tiên xem xét áp dụng cho phản hồi mới theo ngưỡng 1–2/5 hoặc dấu chọn do khách đặt. Góp ý lịch sử giữ trạng thái cũ. Số chưa đọc vượt giới hạn 50 mục trong danh sách vẫn thuộc NOTI-02.

SESSION-023: Hồ sơ hoàn tất khi khảo sát SUPPORT đang đóng vẫn có thông báo hoàn tất. Bật lại khảo sát cho phép trả lời qua trang CS theo điều kiện hiện có. Hệ thống không gửi lại lời mời cho hồ sơ đã hoàn tất.

SESSION-022: Kết luận đã lưu không sửa qua luồng RES → REL. Phản ánh còn chờ có thể được xác minh sau khi hoàn tất ticket. Chưa có quy trình mở lại kết luận. Dữ liệu lịch sử thiếu nguồn xác minh giữ nguyên, và KPI-02 tiếp tục theo dõi kỳ đo và công thức chính thức.

SESSION-021: Báo cáo sai/thiếu lưu `PENDING` và liên kết ticket. Chuyển sang `VERIFIED`/`DISMISSED` thuộc RES → REL. Dữ liệu sai/thiếu cũ thiếu trạng thái xác minh giữ nguyên và nằm ngoài thống kê sai sót. Thống kê khắc phục chỉ nhận phương án từ ticket liên kết với báo cáo đã xác minh.

SESSION-019: Manager và Support phụ trách đã nhận thông báo giao trễ. Các sự kiện nội bộ khác và số chưa đọc đầy đủ tiếp tục ở NOTI-02. KPI-02 theo dõi khác biệt định nghĩa, bao gồm TIM01 còn dùng ETA thay vì cam kết ban đầu.

SESSION-018: TIM → CS gửi lời mời khi mốc giao thành công được ghi trong lúc khảo sát mở. Đơn giao từ trước vẫn dùng điều kiện đủ chuẩn hiện hành để đánh giá. Thông báo nội bộ và tổng số chưa đọc vượt giới hạn danh sách 50 mục còn thuộc NOTI-02.

| ID     | Mức độ             | Trạng thái | Ảnh hưởng và hướng xử lý                                                                                                                                                                                                                                                                                          |
| ------ | ------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| KI-001 | Cao theo npm audit | MITIGATED  | Lockfile Phase 7 áp dụng bản vá effect, glob và minimatch. npm audit toàn bộ và bỏ dev đều báo 0. Xem KI-009 về phiên bản override.                                                                                                                                                                               |
| KI-002 | Thấp               | MITIGATED  | Checkpoint trước MongoDB: Prisma 7.10.1 trên Windows có thể trả schema engine error rỗng khi tạo DB mới. Trong kiểm thử, RUST_LOG=info giúp CLI hoàn tất; script db:migrate đặt mức info riêng cho tiến trình Prisma CLI trên Windows.                                                                                                      |
| KI-003 | Thấp               | FIXED      | Suite HTTP Phase 2 thêm khách hàng thứ hai trong fixture riêng và xác minh cách ly đơn hàng.                                                                                                                                                                                                                      |
| KI-004 | Thấp               | DEFERRED   | Đã xác minh bản build local, dữ liệu demo và runbook. Máy chủ bên ngoài chưa được cấp. RES lưu bằng chứng dạng văn bản có nhãn. TIM dùng biểu phí và thời gian demo.                                                                                                                                              |
| KI-005 | Thấp               | OPEN       | Hết hạn JWT cần đăng nhập lại. Backend chạy loopback cho demo và seed dùng cùng mật khẩu demo cho năm tài khoản local.                                                                                                                                                                                   |
| KI-006 | Thấp               | FIXED      | Sửa export module để Nest khởi tạo JwtGuard từ OrdersModule. Sửa BOM của package.json trên Windows để Jest đọc được.                                                                                                                                                                                              |
| KI-007 | Thấp               | MITIGATED  | Bảng hỏi hiện là phiên bản minh họa `DEMO-2026-11`, được gắn nhãn trên giao diện. Câu trả lời lưu theo mã biến và phiên bản; KPI đọc theo mã. Khi có bảng hỏi khóa luận, thêm phiên bản mới thay vì sửa phiên bản đã dùng (ACADEMIC_ALIGNMENT).                                                                   |
| KI-008 | Thấp               | MITIGATED | SESSION-030 (KPI-02): TIM01 dùng ngày cam kết ban đầu; RES01, RES02, REL01–03 dùng mốc phát hiện, loại sự cố và thời điểm kết luận đã lưu. Dữ liệu tạo trước SESSION-030 thiếu các trường này nằm ngoài mẫu, không được suy đoán. Thông báo, ngày hoàn tất và bản địa hóa lịch sử vẫn không có nhãn bổ sung. |
| KI-009 | Thấp               | OPEN       | npm ls đánh dấu effect 3.22.5, glob 14.0.6 và minimatch 11.0.9 ngoài dải khai báo của một số package cha. npm ci, audit và kiểm thử phát hành dùng đúng lockfile đã vá. Rà lại override với dependency hiện hành khi cập nhật.                                                                         |
| KI-010 | Trung bình | FIXED | Thông báo nghiệp vụ có người nhận theo quyền và tổng số chưa đọc. Ảnh bằng chứng và quản trị tích hợp ở RES-02 và ADMIN-01. Xem SESSION-025. |
| KI-011 | Thấp               | OPEN       | Build frontend trong Git Bash khiến MSYS đổi `VITE_API_URL=/api` thành đường dẫn ổ đĩa và giao diện không gọi được API. Build bằng PowerShell hoặc đặt `MSYS_NO_PATHCONV=1`. Backend giữ trang chính trong bộ nhớ nên cần khởi động lại sau khi build lại.                                                        |
| KI-012 | Thấp               | FIXED      | Admin có thể tạo bản demo mới từ snapshot. Kích hoạt qua MONGO_URL và khởi động lại backend.                                                                                                                                                                   |
| KI-013 | Thấp               | PARTIAL    | Đã thêm root `vercel.json` cho SPA, runbook Render/Vercel và lệnh cài/build/start. Backend local kết nối Atlas và health đạt; URI phải có database path (`/crosscare_demo`). Chưa deploy thử trên hosting thật; cần đặt `FRONTEND_ORIGIN` khớp origin Vercel và kiểm thử health/đăng nhập hai origin. |
