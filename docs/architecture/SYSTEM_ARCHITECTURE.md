# Kiến trúc hệ thống

## Chuyển persistence sang MongoDB

Backend hiện kết nối MongoDB bằng Mongoose qua `MONGO_URL`. Hai portal và hợp đồng HTTP giữ cùng cấu trúc. Model, unique index và ánh xạ quan hệ nằm trong `backend/src/database/models.ts` và `repository.ts`. Transaction nhiều tài liệu dùng replica set local hoặc Atlas. Các mục SQLite bên dưới ghi thiết kế và kết quả kiểm thử trước khi chuyển đổi.

Local dùng replica set `crosscareLocal` trên 27018. MongoDB standalone ở 27017 vẫn phục vụ độc lập. Trình nhập một lần sao chép bản ghi SQLite sang MongoDB trống và giữ nguồn chỉ đọc. [Runbook hiện hành](../operations/DEPLOYMENT.md)

## Phase 8 · Bảng hỏi có phiên bản và mã KPI

Bảng hỏi được khai báo trong registry `backend/src/modules/cs/questionnaire.ts`. Mỗi phiên bản có mã (hiện là `DEMO-2026-11`, nhãn "Bảng hỏi minh họa", `official: false`), thang đo và danh sách biến quan sát có mã ổn định (RES1…TA5). Khảo sát chất lượng lưu `answers` dạng `{ "SEC2": 4, … }` cùng cột `questionnaireVersion`. API từ chối bộ câu trả lời thiếu hoặc thừa mã biến (400) và phiên bản đã cũ (409). Thống kê biến và KPI chỉ đọc phản hồi của phiên bản đang dùng.

Mã KPI vận hành có dạng `KPI_RES01`…`KPI_CS03`, tách khỏi mã biến nghiên cứu. KPI dựa trên khảo sát khai báo biến nguồn trong `catalog.ts` (`KPI_SEC03` → SEC2, `KPI_TIM03` → TIM4, `KPI_TA03` → TA1–TA5) và trả `variables` trong báo cáo. Nếu phiên bản đang dùng không có biến nguồn, KPI trả "Chưa đủ dữ liệu" thay vì lấy câu khác. Migration `20261129000400_academic_alignment` thêm cột phiên bản, chuyển câu trả lời dạng mảng cũ sang dạng theo mã biến theo thứ tự đã dùng khi thu thập và đổi mã ngưỡng KPI đã lưu. Migration không xóa dữ liệu.

Khi có bảng hỏi chính thức: thêm phiên bản mới vào registry (không sửa phiên bản cũ), đặt `official: true`, đổi `activeQuestionnaireId`, rồi cập nhật `variables` của các KPI dựa trên khảo sát theo mã biến chính thức.

## Phase 7 · Bản build và dữ liệu bền vững

Một tiến trình NestJS có thể phục vụ asset Vite và API cùng origin khi bật `SERVE_FRONTEND`. Route frontend hỗ trợ tải lại trực tiếp; các đường dẫn API và asset giữ mã lỗi riêng. Bind mặc định là loopback. Triển khai trên máy chủ dùng reverse proxy với TLS và thư mục SQLite bền vững.

Bộ kiểm tra phát hành chạy DB tạm, seed demo hai lần và kiểm tra Edge trên bản production. Bài diễn tập sao lưu giữ tiến trình nguồn đang chạy, tạo bản sao qua SQLite, phục hồi sang tệp mới và đối chiếu báo cáo sau khi khởi động backend từ bản phục hồi. [Runbook](../operations/DEPLOYMENT.md)

## Phase 6 · Báo cáo KPI

`GET /api/kpi/report?from=YYYY-MM-DD&to=YYYY-MM-DD` trả 18 chỉ số cho Admin/Manager. Hai đầu khoảng ngày tính bao gồm theo UTC+7. Bỏ trống đầu khoảng để mở rộng về phía đó. API trả cỡ mẫu, công thức, ngưỡng đề xuất hoặc cấu hình và trạng thái thiếu dữ liệu. Ghi ngưỡng qua `POST /api/kpi/targets/:id`; tỷ lệ truyền dưới dạng 0–1. `/api/kpi/access-reviews` ghi kết quả rà soát thủ công theo mã tham chiếu duy nhất.

| Module | Mốc thời gian dùng để lọc                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------ |
| RES    | Ngày tạo đơn hoặc hồ sơ. Thông báo chủ động và trao đổi gắn với nhóm đã chọn, đọc trạng thái hiện tại. |
| REL    | Ngày gửi kết quả nhận hàng hoặc ngày kết thúc hồ sơ phục hồi.                                          |
| SEC    | Ngày ghi rà soát, ngày kết luận báo cáo và ngày trả lời khảo sát.                                      |
| TIM    | Ngày giao thực tế hoặc ngày trả lời khảo sát.                                                          |
| TA     | Ngày tạo bản nội dung hoặc ngày trả lời khảo sát.                                                      |
| CS     | Ngày trả lời khảo sát.                                                                                 |

Các kết quả là báo cáo trực tiếp, nên một hành động bổ sung có thể thay đổi số liệu của nhóm đơn hoặc hồ sơ cũ. TIM dùng ETA đang lưu để so với ngày giao. Độ lệch chuẩn tổng thể cần hai đơn có thời lượng hợp lệ. Hiện chưa có lịch sử ETA cam kết ban đầu. Các cột đo lường mới được bổ sung an toàn, không suy đoán kết quả bản địa hóa hoặc ngày hoàn tất lịch sử. KPI_RES01 chỉ tính thông báo chủ động có cờ đo lường sau khi nâng cấp.

Frontend tải riêng module biểu đồ Recharts khi mở trang. CSV giữ giá trị số, cỡ mẫu và công thức; tỷ lệ trong CSV dùng 0–100. Báo cáo chỉ mô tả dữ liệu demo và không dùng dữ liệu nghiên cứu tham chiếu.

## Phase 5 · TA/CS

- **TA.** `/api/ta/catalog` và ảnh phục vụ khách sau công bố. Manager/admin tải một ảnh qua multipart, lưu BLOB trong SQLite và duyệt nội dung tiếng Việt. Server kiểm tra header PNG/JPEG, giới hạn 2 MiB, tối đa 4096 px mỗi chiều và chuẩn công bố 640 × 480 px theo hai cạnh. Nhân viên xem ảnh và nội dung trước khi duyệt. Bản công bố mới lưu trữ bản trước của cùng sản phẩm.
- **Trải nghiệm trực quan.** Phiên bản Gọn hoặc Chi tiết quyết định bố cục của Customer Portal. Chỉ một phiên bản hoạt động. Một khách có một đánh giá cập nhật được theo nội dung và phiên bản. Business xem trung bình và số báo cáo mờ/khó hiểu.
- **CS.** `/api/cs/surveys` kiểm tra đơn đã giao, hỗ trợ đã hoàn tất và cùng chủ sở hữu. Mỗi ngữ cảnh có một phản hồi. Bộ 25 mục có mã ổn định và câu chữ demo; `/api/cs/settings/:kind` mở hoặc đóng từng khảo sát.
- **Tính điểm.** CSAT là tỷ lệ điểm hài lòng 4–5 trên phản hồi sau mua và sau hỗ trợ. CES là trung bình điểm dễ xử lý từ 1 đến 5 sau hỗ trợ, điểm cao hơn là dễ hơn. Hài lòng tổng thể dùng câu riêng trong khảo sát chất lượng. Trung bình từng mục dùng các câu trả lời tương ứng. API trả `null` khi chưa có mẫu.
- **Góp ý.** Khách theo dõi hồ sơ của mình; CSKH chỉ xử lý góp ý gắn với đơn được phân công; manager/admin xử lý toàn bộ. Mỗi góp ý được phân loại thủ công, có phản hồi và tối đa một nhiệm vụ cải thiện kèm kết quả.

## Phase 4 · REL/SEC

- **REL.** `GET /api/rel/orders` lọc theo chủ sở hữu hoặc phân công. Business kiểm chứng SKU, biến thể, số lượng và mã nhận giả lập. Customer có thể gửi yêu cầu điều chỉnh trước vận chuyển. Duyệt điều chỉnh giữ số tiền nguồn, cập nhật thông tin thực hiện đơn và làm kết quả kiểm chứng cũ hết hiệu lực. TIM yêu cầu kiểm chứng khớp trước khi rời trạng thái đã xác nhận. Đơn đã vận chuyển giữ tiến trình hiện hữu.
- **Chất lượng nhà bán.** `GET /api/rel/sellers` dành cho admin và manager. Đơn đã giao nhận tối đa một kết quả từ khách, gồm đúng, sai hoặc thiếu. Tỷ lệ sai/thiếu dùng số phản hồi làm mẫu số. Dưới ba phản hồi được đánh dấu mẫu ít, từ 20% trở lên trên mẫu đủ là rủi ro cao, trên 0% là cần theo dõi.
- **SEC.** `GET /api/sec/policies` trả phiên bản hiện tại theo mục đích. Manager/admin công bố phiên bản mới và xem số lựa chọn của từng phiên bản hiện hành. Customer chỉ xem và sửa lựa chọn của mình cho mục đích tùy chọn. Mục đích thiết yếu được hiển thị riêng.
- **Sự cố.** `/api/sec/incidents` dành cho người gửi cùng admin/manager. Trạng thái đi từ đã báo cáo qua đang xác minh đến đã xác minh hoặc không xác nhận. Kết quả cập nhật được trả cho người gửi.

## Phase 3 · TIM/RES

| API                                                                                              | Quyền và luồng                                                                                                     |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `GET /api/tim/shipments`                                                                         | Đơn theo ownership hoặc phân công, kèm hành trình, ETA, ngày cần nhận, phương thức và lịch sử yêu cầu              |
| `POST /api/tim/shipments/:id/{need,requests}`                                                    | Customer cập nhật ngày cần nhận hoặc yêu cầu đổi phương thức                                                       |
| `POST /api/tim/shipments/:id/{eta,events}`, `POST /api/tim/requests/:id/review`                  | Admin, manager hoặc logistics trong phạm vi đơn cập nhật và duyệt                                                  |
| `GET /api/res/tickets`, `POST /api/res/orders/:id/tickets`, `POST /api/res/tickets/:id/messages` | Customer theo đơn, hỗ trợ theo hồ sơ được phân công, admin/manager toàn phạm vi. Bằng chứng ở dạng văn bản có nhãn |
| `POST /api/res/orders/:id/notice`, `POST /api/res/tickets/:id/assignee`                          | Nội bộ gửi thông báo theo đơn, admin/manager phân công hồ sơ                                                       |
| `POST /api/res/tickets/:id/{options,resolve}`, `POST /api/res/options/:id/{review,choose}`       | Nội bộ đề xuất và hoàn tất giả lập, admin/manager duyệt, customer chọn hoặc từ chối phương án đã duyệt             |
| `GET /api/notifications`, `POST /api/notifications/:id/read`                                     | Người nhận đọc và đánh dấu thông báo của mình                                                                      |

TIM báo nguy cơ khi đơn chưa giao đã quá ETA/ngày cần nhận hoặc ETA vượt ngày cần nhận. Một đơn đang vận chuyển thiếu cập nhật trong 48 giờ được đánh dấu chậm cập nhật. Phương thức giao nhận dùng thời gian và phí demo cố định. Duyệt đổi phương thức cập nhật ETA theo thời gian demo và lưu lịch sử.

Mutation thay đổi nhiều bảng dùng transaction, gồm lưu mốc và trạng thái đơn, xử lý yêu cầu giao nhận và thông báo, duyệt/chọn/hoàn tất phương án. Customer chỉ nhận phương án đã duyệt hoặc đã phản hồi. ID của hồ sơ ngoài phạm vi trả 404. Hai portal cập nhật dữ liệu bằng query invalidation sau cập nhật và polling 15 giây.

CrossCare dùng client–server. React 19, TypeScript, Vite và React Router dựng hai portal. Tailwind 4 và các component shadcn/ui theo mô hình mã nguồn cục bộ cung cấp nền tảng UI. TanStack Query quản lý dữ liệu API. Recharts được cài cho các phase báo cáo.

NestJS là modular monolith dùng REST, DI, class-validator và Swagger. Luồng request đi qua controller, service và Prisma ORM tới SQLite. Frontend dùng chung API client và lấy role từ `GET /api/auth/me`. Backend tải danh tính và role hiện tại từ DB sau khi xác minh JWT HS256. Access token có hạn một giờ, lưu theo tab qua sessionStorage và xóa khi đăng xuất. Nest trả lỗi dạng chuẩn của framework.

| Thư mục                    | Vai trò                                               |
| -------------------------- | ----------------------------------------------------- |
| frontend/src/features      | Auth, tổng quan và hiển thị đơn                       |
| frontend/src/layouts       | Layout auth, business và customer                     |
| frontend/src/routes        | Route guards, danh mục sáu module và trang trạng thái |
| frontend/src/components/ui | Controls, card, dialog, table, status                 |
| backend/src/modules        | Auth, Users, Orders và sáu module nghiệp vụ           |
| backend/src/shared         | Vị trí thông báo, KPI và storage                      |
| backend/src/database       | Prisma Client và cấu hình SQLite                      |
| backend/src/simulator      | Khung tích hợp dữ liệu giả lập                        |
| backend/prisma             | Schema, migration và seed                             |
| docs                       | Kiến trúc, yêu cầu và Project Memory                  |

## Database ban đầu

Migration Phase 2 thêm `User.isActive` mặc định `true` và hai mốc giao hàng tùy chọn trên `Order`. Tài khoản ở trạng thái vô hiệu hóa bị từ chối khi đăng nhập và khi dùng JWT đã cấp. Backend kiểm tra trạng thái hiện tại trong mọi request bảo vệ.

`GET /api/orders` bổ sung `estimatedDeliveryAt` và `deliveredAt`, theo ISO 8601 hoặc `null` khi chưa biết. Dữ liệu cũ được giữ nguyên và các mốc chưa biết được biểu diễn bằng `null`. Seed chỉ điền các mốc giả lập khi tạo đơn mới.

| Bảng     | Quan hệ và ràng buộc                                                   |
| -------- | ---------------------------------------------------------------------- |
| User     | Email duy nhất, Role enum qua Prisma, hash scrypt                      |
| Customer | 1–1 User qua userId duy nhất                                           |
| Seller   | 1–n Product                                                            |
| Product  | SKU duy nhất, thuộc Seller                                             |
| Order    | Thuộc Customer và Product, có thể gán User phụ trách CSKH và logistics |

Giá trị VND lưu dưới dạng số nguyên đồng. Migration thiết lập khóa ngoại và index theo phạm vi đơn hàng. Client SQLite dùng WAL, foreign keys và timeout ghi 5 giây. Seed dùng transaction ngắn cùng ID ổn định. Khi triển khai về sau, dùng storage bền vững và một instance Backend.

## API Phase 1

| Method | Route           | Quyền                                    |
| ------ | --------------- | ---------------------------------------- |
| GET    | /api/health     | Public, truy vấn DB                      |
| POST   | /api/auth/login | Public, email và password                |
| GET    | /api/auth/me    | JWT hợp lệ                               |
| GET    | /api/orders     | JWT và Role Guard, truy vấn theo phạm vi |
| GET    | /docs           | Swagger, môi trường phát triển           |

Admin và manager xem toàn bộ danh sách. Support và logistics xem đơn được gán. Customer xem đơn thuộc hồ sơ của mình. Danh sách trả dữ liệu tóm tắt, không trả hash hoặc dữ liệu liên hệ. Khi mở rộng module, dùng lời gọi service trực tiếp và query invalidation/polling khi cần đồng bộ.
