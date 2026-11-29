# Kế hoạch triển khai CrossCare Phase 08-C

Người dùng đã xác nhận hướng nguyên mẫu học thuật và duyệt LINK-07, NOTI-02, RES-02 và ADMIN-01. Checkpoint đầu phiên `ae619bb`. Giữ React, NestJS, MongoDB/Mongoose, hai portal, năm role, sáu module, 12 cặp chức năng và 18 KPI. [Báo cáo đối chiếu](PROJECT_REQUIREMENTS_REVIEW.md)

1. **TIM → CS và thông báo.** Tận dụng điều kiện `DELIVERED` và unique index phản hồi theo ngữ cảnh. Ghi lời mời trong cùng transaction với mốc giao thành công nếu khảo sát đang mở. Thêm đường dẫn đến đơn trong khảo sát và thao tác đánh dấu tất cả đã đọc theo người nhận. Kiểm thử chuyển trạng thái, gửi lại, phạm vi người nhận và khảo sát trùng.
2. **Các luồng LINK-07 và thông báo nội bộ.** Thứ tự được duyệt sau TIM → CS là TIM → RES, REL → RES, RES → REL, RES → CS, CS → cải thiện, rồi hoàn thiện phần NOTI-02 còn lại. Mỗi luồng bổ sung thông báo nội bộ theo quyền ngay khi triển khai. Kiểm tra trạng thái và định danh sự kiện trong transaction. Duy trì phân công và phê duyệt của con người. [Phê duyệt](../requirements/PHASE_08C_APPROVAL.md)
3. **Ảnh bằng chứng RES.** Dùng validator PNG/JPEG của TA. Lưu một ảnh và metadata trên tin nhắn có bằng chứng trong MongoDB. Danh sách chỉ lấy MIME. API multipart tải lên và API đọc ảnh kiểm tra quyền theo ticket. Giới hạn 2 MiB và 4096 px mỗi chiều. Kiểm thử tệp lỗi, đúng ngưỡng, quá hạn mức, truy cập chéo và hai loại ảnh sau restart.
4. **Quản trị và dữ liệu nền.** Bổ sung route/guard Admin tại API và UI, thực hiện tám nhóm dữ liệu theo phạm vi đã duyệt. Tận dụng KPI Targets và các thao tác nghiệp vụ hiện có. Kiểm tra tham chiếu, ngăn sửa trạng thái đơn qua CRUD, giữ lịch sử khi lưu trữ hoặc vô hiệu hóa. Chạy kiểm thử truy cập và hồi quy hai portal.
5. **Nghiệm thu.** Cập nhật traceability và Project Memory theo bằng chứng từng luồng. Rà các hướng dẫn vận hành cũ, chạy build, typecheck, lint, Jest và release MongoDB. ACAD-01 giữ PARTIAL cho đến khi có bảng hỏi chính thức. Dashboard, reset trên UI và hosting thuộc các bước sau.

ADMIN-01 bắt đầu từ Users. API tạo hồ sơ Customer kèm tài khoản Customer, bảo vệ vai trò có liên kết nghiệp vụ và chặn vô hiệu hóa tài khoản Admin đang dùng. Các nhóm dữ liệu nền tiếp theo cần gọi lại cùng quy tắc bảo toàn tham chiếu khi phân công và lưu trữ.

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

## Đặc tả triển khai REL → RES

| Hạng mục | Quy tắc |
| --- | --- |
| Kích hoạt và dữ liệu đầu vào | Kiểm chứng một đơn `CONFIRMED` bằng SKU, biến thể, số lượng và mã nhận. Sau khi giao, khách gửi kết quả `WRONG` hoặc `MISSING` và nội dung phản ánh. |
| Hành động và đầu ra | Lần kiểm chứng sai mở cảnh báo, lưu các trường không khớp và giữ chặn TIM. Duyệt điều chỉnh làm mất hiệu lực kết quả cũ. Kiểm chứng lại khớp đóng cảnh báo và giữ lịch sử. Người có quyền chọn mở ticket từ cảnh báo. Khi khách báo sai/thiếu, hệ thống lưu `PENDING`, liên kết ticket, chuyển nội dung báo và lưu quan hệ đơn → sản phẩm → nhà bán. |
| Người nhận | Manager và CSKH được phân công nhận cảnh báo hoặc hồ sơ. Logistics được giao đơn chỉ nhận trạng thái chưa đủ điều kiện bàn giao. Khách nhận xác nhận tiếp nhận và có đường dẫn theo dõi. |
| Chống trùng | Dùng khóa ghi trên đơn. Cảnh báo giữ liên kết ticket trong đợt sai lệch đang mở. Báo cáo gửi lại cùng kết quả và nội dung trả cùng ticket. Ticket mở có đúng loại, tác giả và nội dung chỉ được dùng lại khi khớp duy nhất. Cảnh báo trước giao và phản ánh sau giao giữ liên kết riêng. |
| Xử lý lỗi và nghiệm thu | MongoDB transaction hoàn tác khi ghi dở. Kiểm thử không thể vận chuyển khi chưa khớp, sửa và kiểm chứng lại, gửi đồng thời, quyền, thông báo, giữ nội dung, thống kê tránh tính báo cáo chờ xác minh và dữ liệu còn sau restart. |

## Đặc tả triển khai RES → REL

| Hạng mục | Quy tắc |
| --- | --- |
| Kích hoạt và đầu vào | Nhân viên có quyền trên ticket chọn `VERIFIED` hoặc `DISMISSED` và ghi lý do cho phản ánh sai/thiếu `PENDING` liên kết đúng ticket. |
| Kết quả | REL lưu kết luận, thời điểm và người xác minh. RES hiển thị kết luận. Thống kê lấy phản ánh `VERIFIED` theo đơn và chi phí phục hồi từ ticket liên kết theo điều kiện hiện hành. |
| Thông báo | Khách, Manager đang hoạt động và CSKH phụ trách nhận kết quả theo quyền, trừ người vừa thao tác. Ghi chú nội bộ không xuất hiện ở portal khách. |
| Chống trùng và xử lý lỗi | Transaction khóa bản ghi ticket. Gửi lại cùng kết luận và ghi chú trả kết quả cũ. Kết luận khác trả xung đột. Có lỗi thì rollback kết luận và thông báo. |
| Tiêu chí | Kiểm tra cả hai kết luận, quyền, ticket khác cùng đơn, lặp và đồng thời, trạng thái độc lập với hoàn tất ticket, KPI và dữ liệu sau restart. |

## Đặc tả triển khai RES → CS

| Hạng mục | Quy tắc |
| --- | --- |
| Kích hoạt | Người có quyền hoàn tất ticket RES sau khi khách đã chọn phương án. Dùng chuyển đổi `ACCEPTED` → `RESOLVED` hiện hành. |
| Đầu vào và kết quả | Đọc cấu hình SUPPORT trong transaction. Thông báo hoàn tất cho khách của đơn kèm lời mời và liên kết đến ticket nếu khảo sát mở. Nếu đóng, vẫn gửi thông báo hoàn tất. |
| Chống trùng và lỗi | Thông báo ghi trong cùng transaction với chuyển trạng thái. Gửi lại hoặc cập nhật đồng thời không tạo lời mời thứ hai. CS giữ điều kiện quyền sở hữu, trạng thái hoàn tất và unique index phản hồi theo hồ sơ. |
| Tiêu chí | Kiểm tra khảo sát mở/đóng, ticket chưa hoàn tất, sai quyền, gửi đồng thời, mở đúng form từ thông báo, gửi khảo sát và đọc lại sau restart. |

## Đặc tả triển khai CS → cải thiện

| Hạng mục | Quy tắc |
| --- | --- |
| Kích hoạt và đầu vào | Khách đánh dấu góp ý cần xem xét hoặc gửi khảo sát có hài lòng 1–2/5. Khảo sát sau hỗ trợ cũng kích hoạt khi mức độ dễ xử lý là 1–2/5. |
| Hành động và đầu ra | Tạo hoặc đánh dấu góp ý trong danh sách cần xem xét. Góp ý từ khảo sát giữ liên kết đến câu trả lời. Nhân viên dùng các thao tác hiện hành để phân loại, tạo nhiệm vụ và lưu kết quả. |
| Người nhận | Manager đang hoạt động và CSKH đang phụ trách đơn nếu có. Góp ý chung chỉ gửi Manager. Liên kết mở đúng phản hồi trong phạm vi quyền. |
| Chống trùng và xử lý lỗi | Khóa khảo sát duy nhất bảo vệ phản hồi theo ngữ cảnh. Góp ý được đánh dấu và có cùng nội dung, khách, đơn, chưa hoàn tất dùng lại mục đang mở. Ghi phản hồi, mục xem xét và thông báo trong transaction. |
| Tiêu chí | Kiểm tra điểm thấp và góp ý có dấu chọn, phân quyền, gửi lặp, mở từ thông báo, hoàn tất nhiệm vụ và dữ liệu sau restart. |

## Các sự kiện còn lại của NOTI-02

| Sự kiện | Người nhận và đích mở |
| --- | --- |
| Ticket mới, tin nhắn, bằng chứng văn bản | Manager và CSKH phụ trách, trừ người thao tác. Khách nhận xác nhận tạo ticket và tin nhắn của nội bộ. Mở đúng ticket. |
| Phân công ticket | CSKH mới được phân công. Lặp cùng phân công không gửi thêm. |
| Phương án chờ duyệt, khách chọn hoặc từ chối | Manager nhận yêu cầu cần duyệt. Manager và CSKH phụ trách nhận lựa chọn. Khách nhận phương án đã duyệt. Mở đúng ticket. |
| Yêu cầu đổi giao nhận | Manager và Logistics được giao đơn khi có yêu cầu mới. Khách nhận kết quả duyệt. Mở đúng đơn TIM. |
| Báo cáo và cập nhật sự cố an toàn | Manager nhận báo cáo mới. Khách nhận xác nhận và cập nhật của báo cáo thuộc mình. Mở đúng sự cố SEC. |
| Đồng bộ và số chưa đọc | Polling và invalidation hiện có làm mới danh sách và bộ đếm tổng. API ghi đọc theo người nhận, kể cả ngoài 50 mục gần nhất. |

## ADMIN-01 · Dữ liệu nền (SESSION-029)

API `admin/*` và trang `/business/admin/data` chỉ dành cho Admin. Manager, CSKH, vận chuyển và khách nhận 403 ở API, UI điều hướng về tổng quan.

| Nhóm | Thao tác | Quy tắc bảo toàn |
| --- | --- | --- |
| Nhà bán | Thêm, đổi tên, ngừng/kích hoạt | Không xóa. Nhà bán ngừng hoạt động giữ sản phẩm và thống kê, nhưng sản phẩm của họ không dùng cho đơn mới và không nhận sản phẩm mới. |
| Sản phẩm | Thêm, đổi tên, đổi SKU/nhà bán khi chưa có đơn, ngừng bán | SKU duy nhất. Sản phẩm đã có đơn giữ SKU và nhà bán vì REL kiểm chứng theo SKU và thống kê nhà bán đi qua sản phẩm. Không xóa. |
| Khách hàng | Xem hồ sơ, email, trạng thái, số đơn | Tạo/sửa/vô hiệu hóa qua Quản lý tài khoản (SESSION-027), giữ quy tắc vai trò có liên kết nghiệp vụ. |
| Đối tác vận chuyển | Xem tài khoản, số đơn đang xử lý/tổng | Đối tác là tài khoản vai trò Logistics Partner; tạo/vô hiệu hóa qua Quản lý tài khoản, phân công ở mục Đơn hàng. |
| Đơn hàng | Tạo đơn `CONFIRMED`; đổi CSKH/vận chuyển; sửa sản phẩm, biến thể, số lượng, mã nhận, tổng tiền khi chưa có lịch sử | Không nhận trường trạng thái (400). Đơn đã giao không sửa. Đơn có kiểm chứng, phản ánh nhận hàng, yêu cầu điều chỉnh, ticket hoặc đã rời `CONFIRMED` chỉ đổi người phụ trách. Người được phân công phải đang hoạt động và đúng vai trò. Khách và người mới được phân công nhận thông báo dẫn đến TIM. |
| Phương thức giao nhận | Sửa số ngày, phí, tạm ngừng/kích hoạt cho ba phương thức cố định | Lưu ở `shippingOption`, mặc định theo ADR-013 khi chưa có bản ghi. Áp dụng cho đơn mới và yêu cầu đổi phương thức được duyệt sau đó; ETA đã lưu giữ nguyên. Luôn còn ít nhất một phương thức hoạt động. Phương thức tạm ngừng không nhận yêu cầu hoặc phê duyệt mới. Admin khác và Manager nhận thông báo. |
| Ngưỡng KPI | Chỉnh trong Báo cáo KPI | Danh mục 18 KPI cố định; trang dữ liệu nền dẫn đến báo cáo. Chỉ Admin chỉnh ngưỡng, xem mục dưới. |

## Tách quyền nghiệp vụ Admin/Manager

Người dùng giao agent chọn phương án (SESSION-029). Quy tắc: thay đổi áp dụng toàn hệ thống là cấu hình của Admin; thao tác trên hồ sơ nghiệp vụ là của Manager và vai trò vận hành. Admin vẫn đọc toàn bộ module để giám sát. Theo §5 của [PHASE_08C_APPROVAL](../requirements/PHASE_08C_APPROVAL.md).

| Nhóm quyền | Endpoint | Trước | Sau |
| --- | --- | --- | --- |
| Tài khoản, dữ liệu nền, phương thức giao nhận | `admin/*` | Admin | Admin |
| Phê duyệt | RES phân công ticket, duyệt phương án; SEC xử lý sự cố; TA duyệt nội dung và tải bản nháp | Admin, Manager | Manager |
| Xử lý hồ sơ | RES tạo ticket, tin nhắn, ảnh, thông báo chủ động, đề xuất, hoàn tất, kết luận nhận hàng, tạo ticket từ cảnh báo; REL kiểm chứng, duyệt điều chỉnh, tạo ticket từ cảnh báo; CS phân loại, nhiệm vụ, hoàn tất góp ý | Admin, Manager, CSKH (và Customer ở thao tác của khách) | Manager, CSKH (và Customer) |
| TIM | ETA, mốc hành trình, duyệt đổi phương thức | Admin, Manager, Logistics | Manager, Logistics |
| Cấu hình | CS mở/đóng khảo sát; SEC công bố phiên bản chính sách; TA tạo/áp dụng phiên bản giao diện; ngưỡng KPI | Admin, Manager | Admin |
| Đọc và đo lường | Danh sách các module, thống kê REL/CS/TA, báo cáo KPI, rà soát phạm vi SEC1 | Admin, Manager | Giữ chung |

UI ẩn thao tác không thuộc quyền và hiển thị ghi chú giám sát trên module nghiệp vụ khi đăng nhập Admin. Jest kiểm tra Admin đọc được 12 API và nhận 403 ở 14 thao tác nghiệp vụ, Manager nhận 403 ở các API cấu hình. Release Edge kiểm tra Admin không thấy nút phân công, duyệt hoặc tạo yêu cầu trong RES, và Manager không chỉnh được ngưỡng KPI.
