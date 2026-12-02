# Changelog

## SESSION-045 · 2026-12-03

Nhạc nền và âm thanh (`bc30125`):
- Nhạc nền lấy từ demo 9.6, phát bằng nút ở header và trong Hồ sơ của tôi.
- Âm lượng được lưu.
- Tiếng thao tác luôn bật từ lần bấm đầu tiên. Bỏ công tắc âm thanh.

## SESSION-044 · 2026-12-02

Academy V2 (`97123f0`):
- Gộp hai bộ bài theo phòng.
- Sửa 7 lỗi số liệu của hồ sơ ba giai đoạn và báo cáo.
- Thêm hồ sơ nhà bán, thuật ngữ, góc nhìn vai trò, cây hài lòng, XP, huy hiệu, bảng xếp hạng phiên, sao lưu tiến độ và âm thanh tùy chọn.
- Tách dữ liệu thành JSON tĩnh.
- Bổ sung phụ lục báo cáo.

SESSION-040 bổ sung hồ sơ kiểm toán, hướng dẫn theo vai trò, kịch bản bảo vệ và bằng chứng kiểm thử local tại `570e6e8`. [Bộ hồ sơ](../final-report/00_README.md)

## SESSION-038 · 2026-11-30

- Admin có thể xóa tài khoản qua `DELETE /api/admin/users/:id`. Không xóa chính mình hoặc tài khoản có dữ liệu nghiệp vụ liên kết; thông báo và hồ sơ khách hàng trống bị xóa cùng tài khoản.
- Seed nền xóa và tạo lại năm tài khoản demo từ hash tính sẵn trong mã. Màn hình đăng nhập hiển thị email và mật khẩu demo.
- Atlas `crosscare_demo` (trước đó trống) đã được seed nền lại.

## SESSION-037 · 2026-11-30

- Chọn vai trò tự điền email và mật khẩu demo trong cả bản dev và bản build. Seed đồng bộ hash cho năm tài khoản mẫu theo ID, email và vai trò.

## SESSION-034 · 2026-11-30

- Admin có thể xác nhận tạo bản demo từ snapshot tại trang Dữ liệu nền. Tên database kết quả dùng để chuyển kết nối tại môi trường vận hành.
- Ô ngày dùng định dạng `dd/mm/yyyy`, kiểm tra ngày có thật và gửi ISO theo hợp đồng hiện có.
- Cập nhật thông số triển khai Render/Vercel cho npm workspaces và Node 24.

## SESSION-033 · 2026-11-30

- Bổ sung `demo:snapshot` để tạo snapshot MongoDB local và `demo:reset` để tạo một bản demo độc lập, có dữ liệu và chỉ mục của snapshot.
- Bổ sung mốc giao hàng và kiểm chứng trước khi giao cho ba đơn đã giao trong bộ dữ liệu snapshot mới.

## SESSION-032 · 2026-11-30

- Vận chuyển, Độ tin cậy và Hỗ trợ có bảng ở màn hình lớn, danh sách thẻ trên điện thoại và form mở theo thao tác. Điều hướng tự xuống dòng trên màn hình hẹp.
- Thêm xác nhận cho các quyết định nghiệp vụ, đổi vai trò, vô hiệu hóa tài khoản và lưu trữ dữ liệu nền.
- Hai portal có danh sách thông báo gần đây và trung tâm thông báo với bộ lọc, phân trang và thao tác đánh dấu đã đọc.
- Giữ lại dữ liệu đã tải khi làm mới thất bại và hiển thị nút thử lại. Bổ sung mã đơn, hồ sơ, thời gian, trạng thái, điểm và phiên bản trong lịch sử khảo sát.

## SESSION-031 · 2026-11-30

- Trang Tổng quan theo vai trò với việc cần xử lý và chỉ tiêu chất lượng; điều hướng chia nhóm, header tiếng Việt gọn trên mobile; tiêu đề trang có mô tả.
- Bộ lọc mã đơn và trạng thái cho Vận chuyển, Độ tin cậy, Hỗ trợ; bảng KPI gọn hơn; thông báo "Đã lưu" và lỗi tiếng Việt rõ hơn.
- `npm run ui:capture` chụp giao diện năm vai trò; `demo:setup` làm mới trường KPI của fixture demo đã có.

## SESSION-030 · 2026-11-30

- KPI-02: căn chỉnh RES01–03, REL01–03, TIM01–02 và CS01 theo định nghĩa duyệt; SEC03, TIM03, TA03 đọc biến SEC1–SEC4, TIM2, TA1–TA4.
- Lưu ngày cam kết giao ban đầu, tuyến giao, thời điểm phát hiện nguy cơ trễ và loại sự cố của ticket. Báo cáo KPI hiển thị chi tiết TIM02 theo tuyến.

## SESSION-029 · 2026-11-30

- Thêm trang và API Dữ liệu nền cho Admin: nhà bán, sản phẩm, khách hàng, đối tác vận chuyển, đơn hàng và phương thức giao nhận. Bản ghi có lịch sử được lưu trữ thay vì xóa; CRUD không ghi trạng thái đơn, kiểm chứng hay phê duyệt.
- TIM đọc phí và thời gian giao nhận từ cấu hình MongoDB, chặn phương thức tạm ngừng.
- Tách quyền Admin/Manager: Admin cấu hình (khảo sát, chính sách SEC, giao diện TA, ngưỡng KPI) và xem để giám sát; Manager phê duyệt và xử lý nghiệp vụ. Giao diện ẩn thao tác ngoài quyền.

## SESSION-028 · 2026-11-29

- Root `npm run dev` chạy frontend workspace; backend giữ lệnh chạy riêng.
- Thêm Vercel SPA fallback và hướng dẫn install/build/start cùng biến môi trường cho Vercel/Render.
- Sửa `backend/.env` local để URI Atlas có database path `crosscare_demo`; không ghi thông tin xác thực vào Git.

## SESSION-027 · 2026-11-29

- Thêm màn hình và API quản lý tài khoản dành riêng cho Admin. Hỗ trợ tạo, xem, tìm và lọc, đổi vai trò khi dữ liệu cho phép, kích hoạt và vô hiệu hóa.

## SESSION-026 · 2026-11-29

- Ticket hỗ trợ nhận ảnh bằng chứng PNG/JPEG. Ảnh hiển thị trong hội thoại qua API xác thực và gửi thông báo cho người liên quan theo phạm vi ticket.

## SESSION-025 · 2026-11-29

- Bổ sung các sự kiện hồ sơ hỗ trợ, giao nhận và an toàn, điều hướng đúng hồ sơ và đếm tất cả thông báo chưa đọc trên hai portal.

## SESSION-024 · 2026-11-29

- CS đưa điểm khảo sát thấp và góp ý được khách đánh dấu vào danh sách cần xem xét, gửi thông báo theo phạm vi và mở đúng phản hồi từ thông báo.

## SESSION-023 · 2026-11-29

- Thông báo hoàn tất hỗ trợ mở khảo sát và chọn sẵn đúng hồ sơ khi khảo sát SUPPORT đang mở. Dùng điều kiện ticket và khóa duy nhất của CS để giữ một phản hồi hợp lệ trên mỗi hồ sơ.

## SESSION-022 · 2026-11-29

- Ghi kết luận xác minh phản ánh nhận hàng từ ticket liên kết. Lưu người xác minh, thời điểm và ghi chú nội bộ, cập nhật REL và thông báo kết quả theo quyền.

## SESSION-021 · 2026-11-29

- Lưu lịch sử kiểm chứng và cảnh báo sai lệch trước vận chuyển, điều hướng từ thông báo đến đúng đơn và cho phép tạo ticket nếu cần.
- Báo cáo sai/thiếu tạo hoặc liên kết hồ sơ, chuyển nội dung sang RES và thông báo đúng người nhận. Báo cáo đang chờ xác minh nằm ngoài thống kê sai sót đã xác minh.

## SESSION-019 · 2026-11-29

- TIM → RES tạo cảnh báo giao trễ, gửi thông báo theo vai trò và cho phép chuyển một cảnh báo thành một ticket. Thêm lượt kiểm tra định kỳ cho đơn đang vận chuyển.
- Thêm KPI-02 P0 và ghi đối chiếu công thức hiện hành với định nghĩa đã duyệt.

## SESSION-018 · 2026-11-29

- TIM tạo lời mời khảo sát sau mua cho khách khi giao thành công và khảo sát đang mở. Thông báo dẫn đến đúng đơn trong CS. Thêm thao tác đánh dấu tất cả đã đọc theo người nhận.

## SESSION-012 · 2026-11-29

- Gỡ trình nhập SQLite một lần, lệnh gọi và hướng dẫn vận hành liên quan. MongoDB là nguồn dữ liệu duy nhất khi chạy ứng dụng.

## SESSION-011 · 2026-11-29

- Chuyển backend sang MongoDB/Mongoose, thêm replica set local, seed và trình nhập dữ liệu SQLite legacy chỉ đọc.
- Nhập và đối chiếu 37 document trên 25 collection, cập nhật kiểm thử và runbook Render/Atlas.

## SESSION-010 · 2026-11-29

### Added

- Lệnh `npm run demo:setup` tạo `backend/.env` khi thiếu, migrate, seed tài khoản và dữ liệu trình diễn.
- README: cấu trúc thư mục gốc và điều kiện tách triển khai Render/Vercel.

### Changed

- Seed cho phép chạy ở production chỉ khi đặt `ALLOW_DEMO_SEED=true`.

## SESSION-009 · 2026-11-29

### Added

- Registry bảng hỏi có phiên bản; nhãn "Bảng hỏi minh họa" trên form khảo sát, bảng biến quan sát và Báo cáo KPI.
- Cột `SurveyResponse.questionnaireVersion`, migration `20261129000400_academic_alignment`, cột "Biến nguồn" trong Báo cáo KPI và CSV.
- Kiểm thử từ chối bộ câu trả lời sai mã, điểm ngoài thang, phiên bản cũ và mã biến khi cấu hình ngưỡng KPI.

### Changed

- Mã KPI đổi thành KPI_RES01…KPI_CS03. KPI_SEC03, KPI_TIM03, KPI_TA03 đọc biến SEC2, TIM4, TA1–TA5 theo mã.
- API khảo sát nhận `answers` dạng đối tượng theo mã biến. Báo cáo KPI trả `module`, `variables` và thông tin bảng hỏi.
- Seed demo, kiểm thử phát hành, kiến trúc, phạm vi, runbook, truy vết và đối chiếu học thuật cập nhật theo mã mới.

## SESSION-008 · 2026-11-29

### Added

- Bộ tài liệu đánh giá Phase 08: truy vết yêu cầu, rà soát UI/UX, kiểm chứng sáu kịch bản nghiệp vụ, đối chiếu học thuật, kịch bản trình diễn và báo cáo phase.
- Ảnh chụp và log kiểm tra tại docs/phase-008/evidence/session-008.
- Mục Backlog ACAD-01, NOTI-02, RES-02, DEMO-03, LINK-07, ADMIN-01, UX-01 và Known Issues KI-010 đến KI-012.

### Changed

- Roadmap thêm Phase 8 ở trạng thái đang thực hiện. Không thay đổi mã nguồn hoặc schema.

## SESSION-007 · 2026-11-29

### Added

- Chế độ chạy frontend build và API cùng origin.
- Bộ dữ liệu demo bổ sung, kiểm thử bản phát hành trên Edge và sao lưu/phục hồi sang tệp SQLite mới.
- Runbook vận hành và báo cáo tổng kết bảy phase.

### Fixed

- Cập nhật lockfile đến effect, glob và minimatch đã vá để xử lý advisory đã phát hiện.

## SESSION-006 · 2026-11-29

### Added

- 18 KPI tính từ dữ liệu SQLite với bộ lọc kỳ, cỡ mẫu, công thức và ngưỡng cấu hình.
- Báo cáo Business dành cho Admin/Manager, biểu đồ tỷ lệ, CSV và rà soát phạm vi.
- Các trường đo nguồn cho thông báo chủ động, ngày hoàn tất RES và bản địa hóa.

## SESSION-005 · 2026-11-29

### Added

- Tải ảnh, kiểm tra kỹ thuật, duyệt và công bố nội dung tiếng Việt.
- Bố cục phiên bản hóa, phản hồi hình ảnh và số liệu theo phiên bản.
- Khảo sát sau mua, sau hỗ trợ, 25 mục chất lượng và chỉ số tính từ SQLite.
- Góp ý, phân loại, phản hồi và theo dõi nhiệm vụ cải thiện.

## SESSION-004 · 2026-11-29

### Added

- Kiểm chứng đơn trước vận chuyển, duyệt điều chỉnh, kết quả nhận hàng và thống kê nhà bán.
- Chính sách quyền riêng tư có phiên bản, lựa chọn theo tài khoản và quy trình báo cáo/xác minh sự cố.
- Migration cộng thêm và kiểm thử HTTP cho REL/SEC.

### Changed

- TIM yêu cầu kiểm chứng hợp lệ và khớp trước khi đơn đã xác nhận chuyển sang vận chuyển.
- Ghi quy ước tự commit local theo quyền người dùng cấp.

## SESSION-003 · 2026-11-28

### Added

- Hành trình, ETA, ngày cần nhận, cảnh báo và quy trình đổi phương thức giao nhận.
- Ticket, phân công, trao đổi, bằng chứng dạng văn bản và quy trình phục hồi giả lập.
- Thông báo theo người nhận, giao diện hai portal và kiểm thử TIM/RES.

## SESSION-002 · 2026-11-28

### Added

- Trạng thái tài khoản và mốc thời gian giao hàng trong schema, migration, seed và API.
- Kiểm thử HTTP cho hai khách hàng, vai trò nội bộ và tài khoản bị vô hiệu hóa.

### Changed

- Jest chạy với Node VM modules để hỗ trợ dynamic import của Prisma.
- Cập nhật hướng dẫn nâng cấp database và bàn giao Phase 2.

## SESSION-001 · 2026-11-28

### Added

- npm workspaces, React/Vite, NestJS, Prisma/SQLite, lint, format và Jest.
- Hai portal, xác thực chung, route guards, component UI và trạng thái tải/lỗi/rỗng.
- API health, Swagger, login, current user và danh sách đơn theo quyền.
- Migration, seed demo có thể chạy lại, cấu trúc sáu module và tài liệu Project Memory.

### Changed

- Tạo nội dung cho hai thư mục ứng dụng ban đầu đang trống.

### Fixed

- Nâng Prisma từ bản thử cài đặt 7.8 lên 7.10.1 trong phiên sau khi kiểm tra audit.

### Removed

- Không có tệp gốc bị xóa.

### Deferred

- Nghiệp vụ chi tiết, KPI, khảo sát, đồng bộ sàn và triển khai production.
