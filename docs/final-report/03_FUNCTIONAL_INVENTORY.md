# Kiểm kê chức năng và truy vết cuối kỳ

Đơn vị đếm là nhóm hành vi người dùng hoặc vận hành. Một nhóm có thể dùng nhiều màn hình, thao tác hoặc điểm gọi; mức VERIFIED chỉ áp dụng cho các khẳng định được mô tả trong bảng kiểm thử. Ký hiệu A = Admin, Q = Quản lý, S = CSKH, L = Logistics, K = khách. Vai trò có mặt trong dòng có thể chỉ xem. Xem [ma trận quyền](04_ROLE_PERMISSION_MATRIX.md) để phân biệt quyền ghi. Module là tên menu tương ứng trong [tổng quan](02_PRODUCT_OVERVIEW.md). J là Jest, R là release Edge kết hợp thiết lập dữ liệu và C là UI Capture. CODE hoặc tên file/module chỉ là dấu vết mã. [Kiểm thử](06_FUNCTIONAL_VERIFICATION.md)

| ID | Module | Chức năng | Người sử dụng | Mục đích | Đầu vào | Kết quả | Tính chất | Trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | CORE | Đăng nhập, kiểm tra phiên | Tất cả | Vào đúng cổng | Email, mật khẩu | Phiên xác thực và cổng theo vai trò | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F02 | CORE | Đăng xuất | Tất cả | Rời phiên | Nút đăng xuất | Quay về đăng nhập | FUNCTIONAL + MANUAL | VERIFIED | Edge bổ sung với Admin |
| F03 | CORE | Tổng quan và điều hướng hai cổng | Tất cả | Tìm việc theo vai trò | Phiên và dữ liệu được cấp | Thẻ công việc, lối tắt | FUNCTIONAL + AUTOMATED | VERIFIED | R,C |
| F04 | CORE | Danh sách đơn theo phạm vi | Tất cả | Theo dõi đơn | Phiên, bộ lọc | Danh sách giới hạn theo quyền | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F05 | CORE | Trung tâm thông báo, lọc và phân trang | Tất cả | Theo dõi việc phát sinh | Người nhận, trạng thái, trang | Danh sách và liên kết hồ sơ | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F06 | CORE | Đánh dấu một hoặc tất cả đã đọc | Tất cả | Quản lý thông báo | Thông báo cá nhân | Trạng thái và số chưa đọc | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F07 | CORE | Thử lại khi tải lỗi | Tất cả | Khôi phục thao tác | Lỗi tải hoặc làm mới | Thông báo và dữ liệu đã tải nếu có | FUNCTIONAL + MANUAL | VERIFIED | R |
| F08 | RES | Cảnh báo giao trễ | A,Q,S | Phát hiện vấn đề sớm | ETA, mốc, ngày cần | Cảnh báo và thông báo theo phạm vi | FUNCTIONAL + AUTOMATED | VERIFIED | J,R |
| F09 | RES | Chuyển cảnh báo thành hồ sơ | Q,S | Điều phối hỗ trợ | Cảnh báo còn hiệu lực | Một hồ sơ liên kết | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F10 | RES | Mở và xem hồ sơ hỗ trợ | A,Q,S,K | Tiếp nhận và theo dõi | Đơn, tiêu đề, mô tả | Hồ sơ trong phạm vi | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F11 | RES | Gửi lời nhắn chủ động theo đơn | Q,S | Chủ động báo khách | Đơn, nội dung | Thông báo gửi khách | FUNCTIONAL + MANUAL | IMPLEMENTED | res |
| F12 | RES | Phân công nhân viên | Q | Chỉ định người xử lý | Hồ sơ, nhân viên hợp lệ | Người phụ trách | FUNCTIONAL + MANUAL | VERIFIED | J |
| F13 | RES | Trao đổi và ảnh bằng chứng | A,Q,S,K | Lưu trao đổi và chứng cứ | Tin nhắn, ảnh PNG/JPEG | Hội thoại, ảnh và thông báo riêng | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F14 | RES | Đề xuất và so sánh phục hồi | Q,S | Cân nhắc chi phí | Loại phương án, chi phí, mô tả | Đề xuất chờ duyệt | FUNCTIONAL + SIMULATED | VERIFIED | J |
| F15 | RES | Duyệt hoặc từ chối phương án | Q | Kiểm soát quyết định phục hồi | Phương án chờ và quyết định | Trạng thái và thông báo | FUNCTIONAL + MANUAL | VERIFIED | J |
| F16 | RES | Khách lựa chọn phương án | K | Xác nhận cách xử lý | Phương án đã duyệt | Lựa chọn trên hồ sơ | FUNCTIONAL + SIMULATED | VERIFIED | J |
| F17 | RES | Hoàn tất hồ sơ và mời khảo sát | Q,S | Khép xử lý | Hồ sơ đủ điều kiện | Hoàn tất; lời mời CS nếu mở | FUNCTIONAL + AUTOMATED | VERIFIED | J,R |
| F18 | RES | Xác minh phản ánh nhận sai/thiếu | Q,S | Xác định lỗi có bằng chứng | Hồ sơ liên kết, kết luận | Kết quả REL và thông báo | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F19 | REL | Xem và kiểm chứng đóng gói | A,Q,S,K | Ngăn sai trước khi gửi | SKU, biến thể, lượng, tham chiếu người nhận | Kết quả và lịch sử | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F20 | REL | Yêu cầu điều chỉnh đơn | K | Sửa dữ liệu trước gửi | Đơn, nội dung điều chỉnh | Yêu cầu chờ | FUNCTIONAL + MANUAL | VERIFIED | J |
| F21 | REL | Xem xét điều chỉnh | Q,S | Cập nhật theo yêu cầu hợp lệ | Yêu cầu và quyết định | Lịch sử, cần kiểm chứng lại | FUNCTIONAL + MANUAL | VERIFIED | J |
| F22 | REL | Mở hỗ trợ từ sai lệch | Q,S | Điều phối xử lý sai lệch | Đơn có cảnh báo | Hồ sơ RES liên kết | FUNCTIONAL + MANUAL | VERIFIED | J |
| F23 | REL | Xác nhận nhận đúng hoặc báo sai/thiếu | K | Ghi kết quả thực nhận | Đơn đã giao, kết quả, mô tả | Kết quả hoặc hồ sơ cần xác minh | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F24 | REL | Chất lượng nhà bán | A,Q | Giám sát sai sót | Kết quả nhận hàng | Thống kê nhà bán | FUNCTIONAL + AUTOMATED | VERIFIED | J |
| F25 | SEC | Đọc và công bố chính sách | A,Q,K | Minh bạch mục đích | Mục đích, nội dung, phiên bản | Chính sách công bố | FUNCTIONAL + MANUAL | VERIFIED | J |
| F26 | SEC | Đổi lựa chọn đồng ý | K | Quản lý lựa chọn cá nhân | Phiên bản và lựa chọn | Lịch sử đồng ý | FUNCTIONAL + MANUAL | VERIFIED | J |
| F27 | SEC | Báo sự cố và xem kết quả | A,Q,K | Tiếp nhận sự cố | Mô tả của chủ hồ sơ | Báo cáo riêng tư và phản hồi | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F28 | SEC | Xác minh và cập nhật sự cố | Q | Điều phối phản hồi | Hồ sơ, trạng thái, phản hồi | Kết luận và thông báo | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F29 | TIM | Xem hành trình và cam kết | A,Q,S,L,K | Theo dõi giao nhận | Đơn trong phạm vi | ETA, cam kết đầu và lịch sử | FUNCTIONAL + AUTOMATED | VERIFIED | J,R |
| F30 | TIM | Khai ngày cần nhận | K | Cho biết nhu cầu | Ngày hợp lệ | Nhu cầu gắn đơn | FUNCTIONAL + MANUAL | VERIFIED | J |
| F31 | TIM | Cập nhật ETA và mốc giao | Q,L | Bám sát tiến độ | Ngày, trạng thái, mô tả | Mốc, cảnh báo hoặc lời mời | FUNCTIONAL + SIMULATED | VERIFIED | J,R |
| F32 | TIM | Rà soát nguy cơ định kỳ | Hệ thống | Tìm nguy cơ khi chờ | ETA, mốc và nhu cầu | Cảnh báo chống lặp | FUNCTIONAL + AUTOMATED | VERIFIED | J |
| F33 | TIM | So sánh và yêu cầu đổi giao nhận | K | Cân nhắc thời gian và chi phí | Phương thức khả dụng | Yêu cầu đổi phương thức | FUNCTIONAL + SIMULATED | VERIFIED | J |
| F34 | TIM | Xem xét thay đổi giao nhận | Q,L | Điều phối giao nhận | Yêu cầu, quyết định | Cập nhật và thông báo | FUNCTIONAL + SIMULATED | VERIFIED | J,R |
| F35 | TA | Xem danh mục và ảnh theo quyền | A,Q,K | Tra cứu nội dung | Sản phẩm và bản hiển thị | Nội dung hiển thị theo quyền | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F36 | TA | Tải ảnh, lưu nháp và kiểm tra kỹ thuật | Q | Kiểm soát ảnh | Tệp và thông tin tiếng Việt | Bản nháp hoặc lỗi | FUNCTIONAL + MANUAL | VERIFIED | J |
| F37 | TA | Kiểm duyệt, bản địa hóa và công bố | Q | Kiểm soát thông tin | Bản nháp và kết quả duyệt | Bản công bố | FUNCTIONAL + MANUAL | VERIFIED | J |
| F38 | TA | Quản lý phiên bản hiển thị | A | Điều chỉnh giao diện | Thông tin phiên bản và chọn kích hoạt | Phiên bản hoạt động | FUNCTIONAL + MANUAL | VERIFIED | J |
| F39 | TA | Góp ý nội dung và hình ảnh | K | Thu phản hồi | Bản công bố, đánh giá | Góp ý gắn phiên bản | FUNCTIONAL + MANUAL | VERIFIED | J |
| F40 | CS | Mở hoặc đóng khảo sát | A | Quản lý thu thập | Loại và trạng thái | Thiết lập áp dụng | FUNCTIONAL + MANUAL | VERIFIED | J |
| F41 | CS | Mời khảo sát theo ngữ cảnh | Hệ thống | Thu phản hồi đúng thời điểm | Mốc giao hoặc hồ sơ hoàn tất | Lời mời đúng khách | FUNCTIONAL + AUTOMATED | VERIFIED | J,R |
| F42 | CS | Khảo sát mua hàng và sau hỗ trợ | K | Đo trải nghiệm | Đơn/hồ sơ hợp lệ, câu trả lời | Kết quả và lịch sử | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F43 | CS | Tổng hợp điểm và mẫu | A,Q | Xem phản hồi chung | Phản hồi được lưu | Điểm, mẫu, CSAT/CES | FUNCTIONAL + AUTOMATED | VERIFIED | J,R |
| F44 | CS | Gửi và xem góp ý | A,Q,S,K | Tiếp nhận vấn đề | Nội dung, loại, liên kết nếu có | Góp ý theo phạm vi | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F45 | CS | Đưa vấn đề vào diện xem xét | Hệ thống | Ưu tiên điểm thấp | Điểm thấp hoặc góp ý ưu tiên | Góp ý và thông báo | FUNCTIONAL + AUTOMATED | VERIFIED | J,R |
| F46 | CS | Phân loại, tạo và hoàn thành nhiệm vụ | Q,S | Theo dõi cải thiện | Góp ý, phân loại, kết quả | Nhiệm vụ có lịch sử | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F47 | ADMIN | Tra cứu, tạo, chỉnh, vô hiệu tài khoản | A | Kiểm soát người dùng | Tên, email, vai trò, trạng thái | Tài khoản và hiệu lực quyền | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F48 | ADMIN | Xóa tài khoản chưa có nghiệp vụ qua backend | A | Dọn tài khoản đủ điều kiện | Tài khoản rời | Xóa hoặc báo có liên kết | FUNCTIONAL + MANUAL | VERIFIED | J |
| F49 | ADMIN | Nút xóa tài khoản trên giao diện | A | Thao tác tự phục vụ | Tài khoản | Chưa có | FUNCTIONAL + MANUAL | NOT_IMPLEMENTED | AdminUsers |
| F50 | ADMIN | Quản lý nhà bán và sản phẩm | A | Duy trì danh mục | Thông tin nhà bán và SKU | Danh mục và trạng thái | FUNCTIONAL + MANUAL | VERIFIED | J |
| F51 | ADMIN | Danh sách khách và nhân sự | A | Chọn chủ đơn hoặc phân công | Bộ lọc danh sách | Danh sách tham chiếu | FUNCTIONAL + MANUAL | VERIFIED | J |
| F52 | ADMIN | Tạo và chỉnh dữ liệu nền đơn hàng | A | Khởi tạo bản ghi demo | Khách, hàng, phân công | Đơn, mốc và thông báo nếu áp dụng | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F53 | ADMIN | Cấu hình phương thức giao nhận | A | Điều chỉnh lựa chọn | Phương thức, ngày, phí | Lựa chọn áp dụng cho TIM | FUNCTIONAL + MANUAL | VERIFIED | J |
| F54 | KPI | Báo cáo 18 chỉ tiêu và lọc kỳ | A,Q | Giám sát chất lượng | Kỳ và dữ liệu nghiệp vụ | Giá trị, mẫu và cảnh báo | FUNCTIONAL + AUTOMATED | VERIFIED | J,R |
| F55 | KPI | Đổi ngưỡng | A | Thiết lập chuẩn demo | Ngưỡng theo đơn vị | Trạng thái so chuẩn mới | FUNCTIONAL + MANUAL | VERIFIED | J,R |
| F56 | OPS | Seed nền và dữ liệu showcase | Vận hành | Chuẩn bị dữ liệu | Database riêng và fixture | Năm tài khoản và dữ liệu mô phỏng | FUNCTIONAL + SIMULATED | VERIFIED | J,R,C |
| F57 | OPS | Tạo snapshot và khôi phục demo | Vận hành | Tạo bản demo độc lập | Nguồn, snapshot, đích | Bản sao MongoDB | FUNCTIONAL + MANUAL | IMPLEMENTED | demo-snapshot |
| F58 | OPS | Reset Demo qua Admin | A | Tạo bản mới từ snapshot | Snapshot đã cấu hình | Tên bản mới; kích hoạt riêng | FUNCTIONAL + MANUAL | IMPLEMENTED | admin-data |
| F59 | OPS | Health và kiểm tra kết nối | Vận hành | Xác nhận dịch vụ sẵn sàng | Dịch vụ đã chạy | Trạng thái dịch vụ và MongoDB | FUNCTIONAL + AUTOMATED | VERIFIED | R |
| F60 | OPS | Đăng nhập và nghiệp vụ hosted | Tất cả | Trình diễn online | URL và tài khoản cho phép | Chưa có bằng chứng phiên này | FUNCTIONAL + MANUAL | BLOCKED | DEP |
| F61 | ACAD | Bảng hỏi minh họa và ánh xạ chính thức | K,Q | Giải thích số đo | 25 mục minh họa | Điểm demo, thiếu đối chiếu chính thức | FUNCTIONAL + MANUAL | PARTIAL | ACAD-01 |
| F62 | KPI | Căn chỉnh KPI với đặc tả gốc | A,Q | Đồng bộ nghiên cứu | Định nghĩa và dữ liệu chính thức | Chờ tiếp tục sau demo | FUNCTIONAL + AUTOMATED | DEFERRED | KPI-02 |
| F63 | OOS | Thanh toán, vận chuyển thật và tích hợp sàn | Ngoài phạm vi | Vận hành thương mại thật | Hệ thống ngoài | Demo chỉ mô phỏng | Ngoài phạm vi | OUT_OF_SCOPE | Product Scope |
| F64 | OOS | AI và đăng ký công khai | Ngoài phạm vi | Mở rộng sản phẩm | Ngoài phạm vi | Ngoài phạm vi | Ngoài phạm vi | OUT_OF_SCOPE | Product Scope |
| F65 | SEC | Ghi và xem lượt rà soát truy cập | A,Q | Theo dõi phạm vi | Kết quả và ghi chú | Lượt rà soát và nguồn KPI_SEC01 | FUNCTIONAL + MANUAL | VERIFIED | J |
| F66 | KPI | Tải CSV theo bộ lọc | A,Q | Dùng số liệu ngoài màn hình | Kỳ và nhóm chỉ tiêu | Tệp crosscare-kpi-demo.csv | FUNCTIONAL + MANUAL | IMPLEMENTED | KpiPage |

Tổng 66 nhóm. VERIFIED 56 · IMPLEMENTED 4 · NOT_IMPLEMENTED 1 · BLOCKED 1 · PARTIAL 1 · DEFERRED 1 · OUT_OF_SCOPE 2 · FAILED 0.

### Chỉ dẫn truy vết
- Tài khoản và đơn dùng mô hình user, customer, seller, product và order. Quản trị có màn Tài khoản và Dữ liệu nền. Quyền trên máy chủ được đặt ở module admin/users và admin/data.
- RES lưu hồ sơ, hội thoại, ảnh và phương án. REL lưu kiểm chứng, điều chỉnh và xác nhận nhận hàng. TIM lưu mốc và yêu cầu giao nhận. SEC lưu chính sách, đồng ý và sự cố. TA lưu nội dung, phiên bản và góp ý. CS lưu phản hồi, khảo sát, nhiệm vụ và cấu hình.
- Phạm vi module ở `frontend/src/routes/modules.ts`; route chi tiết ở `AppRoutes.tsx`; quyền xử lý và truy vấn theo phạm vi ở `backend/src/modules`. Các route KPI/thông báo nằm trong shared. Cơ sở dữ liệu khai báo 26 bộ dữ liệu trong `backend/src/database/models.ts`.
- ADMIN-01 → quản lý tài khoản/dữ liệu nền và ranh giới Admin–Quản lý. RES-02 → ảnh riêng tư. NOTI-02 → thông báo và trạng thái đã đọc. LINK-07 → WF-01/02/03/07. KPI-01/02 → báo cáo demo và đối chiếu học thuật. DEMO-01/03 → snapshot/Reset. DEP-02 → hosted. UX-01 → điều hướng, lỗi tải và xác nhận. Dấu vết chi tiết của phiên trước giữ tại [ma trận Phase 08](../phase-008/REQUIREMENTS_TRACEABILITY.md).

## Danh mục điểm xử lý đối chiếu từ mã

Danh mục kỹ thuật phục vụ QA. Các đường dẫn có tiền tố chung `/api`. Việc tồn tại điểm xử lý chỉ xác nhận có mã; xem trạng thái F và ca V để biết mức kiểm chứng. [Điều hướng](../../frontend/src/routes/AppRoutes.tsx) · [Menu và nhóm vai trò](../../frontend/src/routes/modules.ts)

| Khu vực | Điểm xử lý | Mã nguồn |
| --- | --- | --- |
| app | `GET /health` | [Mở mã](../../backend/src/app.module.ts#L29) |
| admin-data | `GET /admin/demo-reset` · `POST /admin/demo-reset` · `GET /admin/sellers` · `POST /admin/sellers` · `POST /admin/sellers/:id` · `GET /admin/products` · `POST /admin/products` · `POST /admin/products/:id` · `GET /admin/customers` · `GET /admin/staff` · `GET /admin/orders` · `POST /admin/orders` · `POST /admin/orders/:id` · `GET /admin/shipping-options` · `POST /admin/shipping-options/:method` | [Mở mã](../../backend/src/modules/admin/admin-data.module.ts#L221) |
| auth | `POST /auth/login` · `GET /auth/me` | [Mở mã](../../backend/src/modules/auth/auth.module.ts#L110) |
| cs | `GET /cs/surveys` · `POST /cs/surveys` · `GET /cs/summary` · `POST /cs/settings/:kind` · `GET /cs/feedback` · `POST /cs/feedback` · `POST /cs/feedback/:id/classify` · `POST /cs/feedback/:id/task` · `POST /cs/feedback/:id/complete` | [Mở mã](../../backend/src/modules/cs/cs.module.ts#L420) |
| orders | `GET /orders` | [Mở mã](../../backend/src/modules/orders/orders.module.ts#L67) |
| rel | `GET /rel/orders` · `POST /rel/orders/:id/verify` · `POST /rel/orders/:id/corrections` · `POST /rel/orders/:id/verification-ticket` · `POST /rel/corrections/:id/review` · `POST /rel/orders/:id/receipt` · `GET /rel/sellers` | [Mở mã](../../backend/src/modules/rel/rel.module.ts#L601) |
| res | `GET /res/delay-alerts` · `POST /res/delay-alerts/:id/ticket` · `GET /res/tickets` · `GET /res/assignees` · `POST /res/orders/:id/tickets` · `POST /res/orders/:id/notice` · `POST /res/tickets/:id/assignee` · `POST /res/tickets/:id/messages` · `POST /res/tickets/:id/evidence` · `GET /res/tickets/:id/messages/:messageId/image` · `POST /res/tickets/:id/options` · `POST /res/options/:id/review` · `POST /res/options/:id/choose` · `POST /res/tickets/:id/resolve` · `POST /res/tickets/:id/receipt-review` | [Mở mã](../../backend/src/modules/res/res.module.ts#L691) |
| sec | `GET /sec/policies` · `POST /sec/policies` · `POST /sec/policies/:id/consent` · `GET /sec/incidents` · `POST /sec/incidents` · `POST /sec/incidents/:id/update` | [Mở mã](../../backend/src/modules/sec/sec.module.ts#L267) |
| ta | `GET /ta/catalog` · `GET /ta/contents/:id/image` · `POST /ta/contents` · `POST /ta/contents/:id/review` · `POST /ta/versions` · `POST /ta/versions/:id/activate` · `POST /ta/contents/:id/feedback` | [Mở mã](../../backend/src/modules/ta/ta.module.ts#L289) |
| tim | `GET /tim/shipments` · `POST /tim/shipments/:id/need` · `POST /tim/shipments/:id/eta` · `POST /tim/shipments/:id/events` · `POST /tim/shipments/:id/requests` · `POST /tim/requests/:id/review` | [Mở mã](../../backend/src/modules/tim/tim.module.ts#L392) |
| admin-users | `GET /admin/users` · `POST /admin/users` · `POST /admin/users/:id` · `DELETE /admin/users/:id` | [Mở mã](../../backend/src/modules/users/admin-users.module.ts#L178) |
| kpi | `GET /kpi/report` · `POST /kpi/targets/:id` · `GET /kpi/access-reviews` · `POST /kpi/access-reviews` | [Mở mã](../../backend/src/shared/kpi/kpi.module.ts#L482) |
| notifications | `GET /notifications` · `GET /notifications/inbox` · `GET /notifications/unread-count` · `POST /notifications/read-all` · `POST /notifications/:id/read` | [Mở mã](../../backend/src/shared/notifications/notifications.module.ts#L24) |
