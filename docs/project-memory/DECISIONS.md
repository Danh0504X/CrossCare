# Architecture Decisions

## Phase 08-C · 2026-11-29

- ADMIN-01 triển khai từng nhóm dữ liệu. Quản lý tài khoản dùng guard Admin ở API và route UI. Giữ tài khoản có lịch sử, chặn đổi vai trò nếu còn liên kết theo vai trò cũ, và khóa các bản ghi quản trị theo thứ tự ổn định để giữ quyền Admin đang dùng.

- RES-02 lưu một ảnh tối đa 2 MiB trực tiếp trên tin nhắn bằng chứng trong MongoDB. Danh sách ticket chỉ lấy loại ảnh. API tải ảnh riêng dùng quyền ticket và header riêng tư. Cách này giữ ảnh cùng tin nhắn mà không cần collection mới.

- NOTI-02 duy trì danh sách 50 thông báo gần nhất và đếm riêng toàn bộ chưa đọc theo người nhận. Thông báo nghiệp vụ ưu tiên Manager và nhân viên có phạm vi. Admin không nhận broadcast nghiệp vụ. Ảnh bằng chứng và quản trị có sự kiện riêng khi triển khai RES-02 và ADMIN-01.

- CS → cải thiện dùng điểm hài lòng hoặc mức dễ xử lý 1–2/5 và dấu chọn do khách chủ động đặt. Đây là ngưỡng vận hành demo. Thông báo góp ý chung cho phép không gắn đơn. Người phụ trách tiếp tục phân loại và quyết định nhiệm vụ.

- RES → REL lưu một kết luận rõ ràng trên báo cáo gắn đúng ticket. Khóa ghi ticket bảo vệ phạm vi phân công và các lần gửi trùng. Đóng ticket, đổi trả hoặc hoàn tiền theo quy trình RES không thay cho xác minh. Ghi chú xác minh chỉ hiển thị cho người nội bộ có quyền.

- REL → RES khóa ghi theo đơn trong MongoDB transaction. Cảnh báo kiểm chứng và phản ánh nhận hàng có liên kết riêng. Một đơn giữ một kết quả nhận hàng theo hợp đồng REL hiện tại. Gửi lại nguyên nội dung trả cùng liên kết, kết quả khác bị từ chối. Chỉ dùng lại ticket mở khi khớp duy nhất đơn, loại phản ánh, tác giả và nội dung.

- Phiên tiếp theo đã duyệt thứ tự TIM → RES, REL → RES, RES → REL, RES → CS, CS → cải thiện rồi hoàn thiện NOTI-02. Thông báo được triển khai cùng từng luồng. TIM kiểm tra quá hạn mỗi phút qua timer NestJS và ghi sự cố theo thứ tự transaction trên từng đơn. KPI-02 tách kiểm chứng công thức kỹ thuật khỏi nghiệm thu định nghĩa và học thuật. [Phê duyệt bổ sung](../requirements/PHASE_08C_APPROVAL.md)

- Người dùng xác nhận phạm vi nguyên mẫu học thuật và duyệt LINK-07, NOTI-02, RES-02 và ADMIN-01. Giữ kiến trúc và MongoDB hiện tại. Liên thông dùng service và transaction tại backend. Khảo sát sau mua dùng trạng thái giao và khóa duy nhất hiện có. [Kế hoạch](../phase-008/IMPLEMENTATION_PLAN_08C.md)

## MongoDB · 2026-11-29

- Đổi persistence sang MongoDB/Mongoose theo yêu cầu vận hành Atlas. Giữ hợp đồng dữ liệu nghiệp vụ và các transaction. Local dùng replica set riêng, Atlas dùng URI ở biến môi trường.
- Trình nhập legacy mở SQLite chỉ đọc, chuyển kiểu BSON và giữ ID, hash, ảnh, mốc thời gian. Chỉ nhập vào MongoDB CrossCare trống.

## Phase 8 · 2026-11-29

- ADR-037 (SESSION-038) theo yêu cầu người dùng, seed nền xóa và tạo lại năm tài khoản demo từ hash tính sẵn trong mã, thay ADR-009 với riêng nhóm tài khoản này. ID giữ cố định để dữ liệu mẫu còn liên kết. Admin chỉ xóa được tài khoản không có dữ liệu nghiệp vụ; tài khoản có lịch sử dùng vô hiệu hóa.
- ADR-036 (SESSION-031) theo yêu cầu người dùng, KPI-02 tạm dừng ở mức demo dùng được và ưu tiên UX-01. Fixture demo được làm mới tại chỗ (chỉ trường KPI còn trống của DEMO-701/702) thay vì đợi Reset Demo. Tổng quan dùng lại API nghiệp vụ hiện có, không thêm endpoint thống kê riêng; bằng chứng giao diện chụp bằng `npm run ui:capture`.
- ADR-035 (SESSION-030) KPI-02 căn chỉnh theo §4 PHASE_08C_APPROVAL với dữ liệu ghi tại nguồn: cam kết giao ban đầu là ETA đầu tiên và không đổi; tuyến do Admin nhập; nguy cơ trễ lưu thời điểm phát hiện; ticket lưu loại sự cố. RES01 đo đơn có nguy cơ trễ được báo chủ động; RES02 đo sự cố đủ điều kiện; RES03 gộp tin liên tiếp của khách thành một lượt trên hồ sơ đã hoàn tất; REL01/REL02 dùng đơn có kết quả xác định, `DISMISSED` tính là giao đúng; REL03 là trung bình mỗi sự cố; TIM02 báo tuyến có độ lệch lớn nhất kèm chi tiết; CS01 là điểm hài lòng sau hỗ trợ. Không ghi lùi dữ liệu cũ; ngưỡng lưu theo đơn vị cũ bị bỏ qua. Quy tắc đo chờ người dùng duyệt.
- ADR-034 (SESSION-029) tách quyền theo §5 PHASE_08C_APPROVAL: cấu hình áp dụng toàn hệ thống (mở/đóng khảo sát, phiên bản chính sách SEC, phiên bản giao diện TA, ngưỡng KPI, phương thức giao nhận) chỉ Admin; phê duyệt và xử lý hồ sơ chỉ Manager cùng vai trò vận hành; Admin giữ quyền đọc để giám sát. Rà soát phạm vi SEC1 giữ chung vì là dữ liệu đo. Không dùng permission engine động; quyền khai báo bằng `@Roles` và helper `isOperator` trên UI.
- ADR-033 (SESSION-029) dữ liệu nền dùng API `admin/*` riêng cho Admin. Nhà bán và sản phẩm lưu trữ bằng `isActive`; bản ghi cũ thiếu trường được coi là đang hoạt động. Khách hàng và đối tác vận chuyển là tài khoản theo vai trò, không thêm thực thể tổ chức. Đơn tạo mới ở `CONFIRMED`; CRUD không ghi trạng thái, kiểm chứng hay phê duyệt và chỉ sửa thông tin thực hiện khi đơn chưa có lịch sử REL/RES/TIM. Phương thức giao nhận chuyển từ hằng số sang collection `shippingOption`, mặc định theo ADR-013.
- ADR-030 bảng hỏi được quản lý bằng registry phiên bản trong mã nguồn. Câu trả lời chất lượng lưu dạng đối tượng theo mã biến cùng `questionnaireVersion`. Thống kê và KPI chỉ đọc phiên bản đang dùng. Phiên bản đã thu thập không được sửa; bảng hỏi chính thức là phiên bản mới.
- ADR-031 mã KPI vận hành dùng dạng `KPI_<module><số>`, tách khỏi mã biến nghiên cứu. KPI dựa trên khảo sát khai báo biến nguồn trong catalog. Migration `20261129000400_academic_alignment` chuyển dữ liệu cũ một cách bảo toàn: mảng câu trả lời theo thứ tự đã thu thập và mã ngưỡng KPI.
- ADR-032 kể từ kế hoạch khắc phục Phase 8, agent không tự commit khi chưa được người dùng xác nhận trong phiên; agent chuẩn bị Commit Draft để người dùng commit.
- ADR-027 phiên đầu Phase 8 chỉ đánh giá. Kiểm tra chạy trên bản build production với SQLite tạm, không dùng database phát triển. Thao tác nghiệp vụ gọi đúng endpoint của form portal, sau đó chụp giao diện để đối chiếu.
- ADR-028 tạm dùng khôi phục snapshot sang tệp mới làm Reset Demo cho buổi trình diễn, thay vì xóa dữ liệu hoặc chạy lại seed. Lệnh reset riêng được đưa vào Backlog DEMO-03.
- ADR-029 không viết lại câu chữ 25 biến quan sát khi chưa có bảng hỏi chính thức. Phương án thay thế là gắn nhãn minh họa, chờ người dùng quyết định.

## Phase 7 · 2026-11-29

- ADR-024 dùng một tiến trình phục vụ bản build và API cùng origin để giảm cấu hình triển khai demo. Loopback là mặc định, TLS đặt ở reverse proxy của hạ tầng.
- ADR-025 sao lưu và phục hồi sang tệp đích mới bằng SQLite. Bài kiểm thử đọc lại từ bản phục hồi để xác minh cả dữ liệu đã ghi trong WAL.
- ADR-026 tách seed nền và seed trình diễn. Seed trình diễn thêm dữ liệu có mẫu cho 18 KPI, chạy lặp và giữ thay đổi đã phát sinh.

## Phase 6 · 2026-11-29

- ADR-021 tính KPI truy vấn trực tiếp SQLite trong một transaction đọc. Khoảng ngày bao gồm hai đầu theo UTC+7. Mỗi KPI dùng đúng mốc sự kiện hoặc nhóm đối tượng đã nêu trong công thức.
- ADR-022 coi ngưỡng là cấu hình quản trị demo. Phân biệt mẫu số bằng 0 với giá trị bằng 0; độ lệch chuẩn cần ít nhất hai đơn.
- ADR-023 ghi rà soát phạm vi thủ công bằng mã tham chiếu, không dùng lưu lượng hay dữ liệu truy cập thực tế ngoài demo. Chỉ lưu số liệu cần thiết cho SEC1.

## Phase 5 · 2026-11-29

- ADR-018 dùng multipart và SQLite BLOB cho ảnh demo giới hạn 2 MiB, phục vụ qua endpoint xác thực và giới hạn nội dung công bố. Bản địa hóa được nhập và duyệt thủ công.
- ADR-019 giữ hai mẫu bố cục và một phiên bản hoạt động. Phản hồi được gắn với cả phiên bản và nội dung đã xem.
- ADR-020 dùng 25 mục demo có mã ổn định, điểm 1–5, một phản hồi mỗi ngữ cảnh và công thức thống nhất trong CS. Phản hồi sau mua hoặc hỗ trợ yêu cầu cùng chủ sở hữu.

## Phase 4 · 2026-11-29

- ADR-015 dùng bản đối chiếu mới nhất cho từng đơn và giữ lịch sử yêu cầu điều chỉnh. Sửa thông tin thực hiện đơn làm mất hiệu lực kết quả đối chiếu cũ. TIM chỉ cho đơn đã xác nhận rời trạng thái này khi kiểm chứng hợp lệ và không còn yêu cầu chờ xử lý.
- ADR-016 lưu chính sách bất biến theo mục đích/phiên bản và lựa chọn theo tài khoản/phiên bản. Người quản lý thấy thống kê tổng hợp. Admin và manager xử lý báo cáo sự cố, customer chỉ đọc báo cáo của mình.
- ADR-017 ghi nhận quyền tự commit local từng phiên. Snapshot đã stage được kiểm tra trước, các checkpoint chỉ được ghi vào lịch sử sau khi xác minh bằng Git.

## Phase 3 · 2026-11-28

- ADR-012 giữ phân quyền TIM theo đơn và RES theo hồ sơ đã phân công. Hai chức năng chia sẻ phạm vi đơn cho bước tạo yêu cầu, sau đó xử lý trên các bảng nghiệp vụ riêng.
- ADR-013 dùng biểu phí và thời gian giao nhận giả lập, kiểm tra nguy cơ theo ETA và hạn cần nhận, cùng ngưỡng 48 giờ cho luồng đang vận chuyển. Duyệt phương thức cập nhật ETA trong cùng transaction với yêu cầu và thông báo.
- ADR-014 lưu bằng chứng dạng văn bản có nhãn và tách đề xuất, duyệt, lựa chọn, hoàn tất thành các trạng thái có điều kiện. Lưu kết quả giả lập và chi phí VND, không tạo giao dịch thanh toán.

## Phase 2 · 2026-11-28

- ADR-010 dùng trạng thái `isActive` và truy vấn theo mỗi request vì JWT có thể đã được cấp trước khi tài khoản bị vô hiệu hóa. Việc khóa vĩnh viễn từng JWT cần một cơ chế thu hồi riêng và nằm ngoài phạm vi hiện tại.
- ADR-011 dùng hai cột thời gian nullable cho ETA và giao thực tế. Migration cộng thêm trường để giữ bản ghi cũ và biểu diễn rõ ngày chưa biết. Hành trình nhiều mốc sẽ được thiết kế khi làm TIM.

Ngày ghi nhận 2026-11-28.

| ID      | Vấn đề         | Quyết định và lý do                                                                                   | Phương án đã xem xét                       | Hệ quả                                                                        |
| ------- | -------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------- |
| ADR-001 | Tách nghiệp vụ | NestJS modular monolith và Controller–Service–Prisma để giữ triển khai đơn giản                       | Microservices, repository layer mỗi module | Module dùng chung DB, liên kết qua service khi có logic                       |
| ADR-002 | Dữ liệu demo   | SQLite, Prisma 7 và adapter better-sqlite3 cho DB local có migration                                  | PostgreSQL, server DB riêng                | Native addon và schema engine, một instance khi triển khai                    |
| ADR-003 | Giao tiếp      | REST, Swagger, TanStack Query để đọc dữ liệu có thể kiểm tra                                          | GraphQL, WebSocket ngay Phase 1            | Đồng bộ sau bằng invalidation hoặc polling                                    |
| ADR-004 | Hai portal     | Một React app, một backend và hai layout theo Role                                                    | Nhân đôi ứng dụng và nghiệp vụ             | UI guard để điều hướng; backend bắt buộc lọc dữ liệu                          |
| ADR-005 | Xử lý dữ liệu  | Dùng quy tắc và thao tác có thẩm quyền cho nghiệp vụ sau                                              | AI Vision, OCR, LLM                        | Không thêm AI SDK hay dữ liệu phân tích gán sai xuất xứ                       |
| ADR-006 | Cài đặt        | npm workspaces và một lockfile để cài đồng nhất                                                       | Hai lockfile độc lập                       | Chạy script với `-w frontend` hoặc `-w backend`                               |
| ADR-007 | Cây thư mục    | Gộp file nhỏ khi cùng trách nhiệm, UI nghiệp vụ khai báo theo danh mục route, chỉ tạo thư mục sử dụng | Tạo sẵn mọi thư mục định hướng             | Tách feature riêng khi có logic; backend giữ sáu module Nest rỗng có chủ đích |
| ADR-008 | JWT            | Bearer JWT một giờ, danh tính tra DB mỗi request và token lưu theo tab                                | Refresh token, quản lý phiên phức tạp      | Hết phiên cần đăng nhập lại; thu hồi riêng từng token chưa có                 |
| ADR-009 | Seed           | ID ổn định, upsert không cập nhật dữ liệu có sẵn và transaction ngắn                                  | Reset DB mỗi lần seed                      | Chạy lại giữ cả dữ liệu và mật khẩu đã tạo                                    |
