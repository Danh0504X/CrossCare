# Ma trận truy vết yêu cầu · Phase 08

## Tổng hợp hiện hành trên MongoDB · SESSION-030

| Yêu cầu | Kiểm chứng kỹ thuật | Kiểm chứng nghiệp vụ | Đối chiếu học thuật |
| --- | --- | --- | --- |
| ADMIN-01 · Users | VERIFIED. Jest kiểm tra guard, tạo Customer có hồ sơ, email trùng, đổi vai trò, vô hiệu hóa, token cũ, liên kết nghiệp vụ và cạnh tranh giữa hai Admin. Edge kiểm tra tạo, tìm, vô hiệu hóa, Manager bị điều hướng và dữ liệu sau restart. | VERIFIED cho quản lý tài khoản. | Không áp dụng. |
| ADMIN-01 · Dữ liệu nền | VERIFIED. Jest kiểm tra guard năm vai trò, SKU trùng/sai mẫu, khóa SKU và nhà bán khi đã có đơn, nhà bán ngừng hoạt động chặn đơn và sản phẩm mới, tạo đơn kèm mốc và thông báo, từ chối trường trạng thái, giới hạn sửa đơn có lịch sử, đơn đã giao, cấu hình giao nhận áp dụng cho TIM và giữ một phương thức hoạt động. Edge tạo đơn từ UI, Manager không có đường vào và đơn còn sau restart. | VERIFIED cho dữ liệu nền. | Không áp dụng. |
| ADMIN-01 · Tách quyền | VERIFIED. Jest kiểm tra Admin đọc 12 API module, nhận 403 ở 14 thao tác phê duyệt/xử lý, Manager nhận 403 ở mở/đóng khảo sát, công bố chính sách, phiên bản giao diện và ngưỡng KPI, đồng thời vẫn vào được handler phê duyệt. Release Edge kiểm tra UI RES của Admin không có thao tác và ngưỡng KPI chỉ Admin lưu được. | VERIFIED theo ADR-034. | Không áp dụng. |
| LINK-07, NOTI-02, RES-02 | Hồi quy Jest và release Edge trên MongoDB đạt. | VERIFIED theo phạm vi các phiên trước. | Giữ bảng hỏi hiện hành. |
| KPI-02 | VERIFIED kỹ thuật (SESSION-030). Jest dựng fixture đủ mẫu, thiếu mẫu và lịch sử chưa biết cho RES01–03, REL01–03, TIM01–02, CS01, SEC03, TIM03, TA03; kiểm tra cam kết ban đầu không đổi khi sửa ETA, đơn cũ giữ null, ticket ghi loại sự cố, ngưỡng theo đơn vị cũ bị bỏ qua. Release có đủ 18 KPI. | PARTIAL: chờ người dùng duyệt quy tắc đo; SEC01–02, TA01–02, CS02 chờ đặc tả gốc. | ACAD-01 PARTIAL; CS03 chưa căn chỉnh. |

[Nhật ký SESSION-029](../project-memory/sessions/SESSION-029.md) · [Nhật ký SESSION-030](../project-memory/sessions/SESSION-030.md)

## Tổng hợp hiện hành trên MongoDB · SESSION-026

| Yêu cầu | Kiểm chứng kỹ thuật | Kiểm chứng nghiệp vụ | Đối chiếu học thuật |
| --- | --- | --- | --- |
| RES-02 | VERIFIED. Jest kiểm tra giới hạn 2 MiB, HTTP 413, tệp giả ảnh, token, ghép sai ticket, người không được phân công, header riêng tư và API không trả binary trong danh sách. Edge tải lên và hiển thị PNG/JPEG, đọc dữ liệu sau restart. | VERIFIED cho khách và nhân viên có quyền trong hội thoại, kèm thông báo theo hồ sơ. | Không áp dụng. |
| NOTI-02, LINK-07 | Hồi quy Jest và Edge trên MongoDB đạt. | VERIFIED. Có thông báo khi thêm ảnh bằng chứng. | Giữ bảng hỏi hiện hành. |
| ADMIN-01 | Chưa thực hiện phần bổ sung. | OPEN, tiếp theo. | Không áp dụng. |
| KPI-02 | Release xác nhận đủ 18 KPI. | OPEN. | ACAD-01 PARTIAL. |

[Nhật ký SESSION-026](../project-memory/sessions/SESSION-026.md)

## Tổng hợp hiện hành trên MongoDB · SESSION-025

| Yêu cầu | Kiểm chứng kỹ thuật | Kiểm chứng nghiệp vụ | Đối chiếu học thuật |
| --- | --- | --- | --- |
| NOTI-02 | VERIFIED. Jest kiểm tra người nhận, lặp, đánh dấu theo quyền và đếm 55 mục khi danh sách chỉ trả 50. Edge mở báo cáo SEC từ thông báo và kiểm tra tổng sau đánh dấu tất cả. | VERIFIED cho các sự kiện nghiệp vụ hiện hành. Ảnh và quản trị bổ sung trong RES-02, ADMIN-01. | Không áp dụng. |
| LINK-07 | Hồi quy Jest và Edge trên MongoDB đạt. | VERIFIED cho sáu luồng trong phạm vi Phase 08-C. | Giữ bảng hỏi hiện hành. |
| RES-02, ADMIN-01 | Chưa triển khai phần bổ sung. | OPEN. Tiếp theo RES-02. | Không áp dụng. |
| KPI-02 | Release xác nhận 18 KPI và MongoDB sau restart. | OPEN cho định nghĩa đã duyệt. | ACAD-01 PARTIAL. |

[Nhật ký SESSION-025](../project-memory/sessions/SESSION-025.md)

## Tổng hợp hiện hành trên MongoDB · SESSION-024

| Yêu cầu | Kiểm chứng kỹ thuật | Kiểm chứng nghiệp vụ | Đối chiếu học thuật |
| --- | --- | --- | --- |
| LINK-07 · CS → cải thiện | VERIFIED. Jest kiểm tra điểm thấp, góp ý đánh dấu, gửi đồng thời và người nhận theo phạm vi. Edge mở đúng phản hồi từ thông báo, phân loại, tạo nhiệm vụ, lưu kết quả và đọc lại sau restart. | VERIFIED cho việc tiếp nhận vào danh sách xem xét và xử lý nhiệm vụ bởi nhân viên. | Ngưỡng 1–2/5 là quy tắc quản trị demo. |
| LINK-07 · Năm luồng còn lại | Hồi quy Jest và release Edge đạt. | VERIFIED theo bằng chứng các phiên trước. LINK-07 còn mở theo dependency NOTI-02. | Giữ bảng hỏi hiện hành. |
| NOTI-02 | Xác minh nhận thông báo có đơn và góp ý chung không có đơn. | PARTIAL, còn các sự kiện khác và tổng số chưa đọc. | Không áp dụng. |
| KPI-02 | Release có đủ 18 KPI và dữ liệu sau restart. | OPEN. | ACAD-01 PARTIAL. |

[Nhật ký SESSION-024](../project-memory/sessions/SESSION-024.md)

## Tổng hợp hiện hành trên MongoDB · SESSION-023

| Yêu cầu | Kiểm chứng kỹ thuật | Kiểm chứng nghiệp vụ | Đối chiếu học thuật |
| --- | --- | --- | --- |
| LINK-07 · RES → CS | VERIFIED. Jest kiểm tra quyền, trạng thái ticket, cấu hình mở/đóng, lời mời và phản hồi trùng. Edge mở lời mời, chọn đúng hồ sơ, gửi khảo sát và đọc lại sau restart. | VERIFIED cho lời mời và một phản hồi sau hỗ trợ trên mỗi hồ sơ hợp lệ. | Dùng câu hỏi sau tương tác hiện hành. |
| LINK-07 · TIM → CS, TIM → RES, REL → RES, RES → REL | Hồi quy Jest và release Edge đạt. | VERIFIED theo bằng chứng các phiên trước. | Giữ bảng hỏi hiện hành. |
| LINK-07 · CS → cải thiện | Phần tự động chưa kiểm thử. | OPEN. | ACAD-01 PARTIAL. |
| NOTI-02 | Đã kiểm tra lời mời khảo sát dành cho khách của đơn. | PARTIAL cho toàn bộ nhóm. | Không áp dụng. |
| KPI-02 | Release vẫn có đủ 18 KPI và so sánh kết quả qua restart. | OPEN cho đối chiếu hoàn chỉnh. | Chờ bảng hỏi chính thức. |

[Nhật ký SESSION-023](../project-memory/sessions/SESSION-023.md)

## Tổng hợp hiện hành trên MongoDB · SESSION-022

| Yêu cầu | Kiểm chứng kỹ thuật | Kiểm chứng nghiệp vụ | Đối chiếu học thuật |
| --- | --- | --- | --- |
| LINK-07 · RES → REL | VERIFIED. Jest kiểm tra sai quyền, đúng liên kết, hai kết luận, gửi đồng thời, ghi chú nội bộ, một thông báo kết quả và chi phí từ đúng ticket. Edge kiểm tra lưu qua UI, khách xem trên REL và kết luận tồn tại sau restart. | VERIFIED cho xác minh rõ ràng và cập nhật nguồn sai sót/chi phí theo điều kiện hiện hành. Việc đóng ticket không làm thay đổi kết luận. | Không áp dụng. |
| LINK-07 · TIM → CS, TIM → RES, REL → RES | Hồi quy Jest và release Edge đạt. | VERIFIED theo bằng chứng các phiên trước. | Giữ khảo sát hiện hành. |
| LINK-07 · RES → CS, CS → cải thiện | Chưa kiểm chứng phần tự động. | OPEN. | ACAD-01 vẫn PARTIAL. |
| NOTI-02 | Kết luận phản ánh có thông báo theo quyền và liên kết hồ sơ. | PARTIAL cho toàn bộ nhóm. | Không áp dụng. |
| KPI-02 | Đủ 18 KPI trên release. Case thử nghiệm chỉ tăng một mẫu xác minh và cộng chi phí của ticket liên kết. | OPEN cho đối chiếu hoàn chỉnh. | Chờ bảng hỏi chính thức. |

[Nhật ký SESSION-022](../project-memory/sessions/SESSION-022.md)

## Tổng hợp hiện hành trên MongoDB · SESSION-021

| Yêu cầu | Kiểm chứng kỹ thuật | Kiểm chứng nghiệp vụ | Đối chiếu học thuật |
| --- | --- | --- | --- |
| LINK-07 · REL → RES | VERIFIED. Jest kiểm tra chặn TIM, duyệt điều chỉnh và lưu lịch sử, sai quyền, yêu cầu song song, dùng lại hồ sơ đúng sự cố, loại báo cáo pending khỏi số sai sót. Edge mở đúng đơn/ticket từ thông báo và xác minh lịch sử cùng liên kết sau restart. | VERIFIED cho cảnh báo trước giao và chuyển phản ánh sai/thiếu sang RES. Kết luận xác minh thuộc RES → REL. | Không áp dụng. |
| LINK-07 · TIM → RES và TIM → CS | Release Edge kiểm thử hồi quy trên MongoDB. | VERIFIED theo SESSION-018 và SESSION-019. | Giữ phiên bản khảo sát hiện tại. |
| LINK-07 · RES → REL, RES → CS, CS → cải thiện | Chưa kiểm thử phần tự động được duyệt. | OPEN. | ACAD-01 PARTIAL khi có liên quan. |
| NOTI-02 | Kiểm thử thông báo theo vai trò của TIM → RES và REL → RES. | PARTIAL. Còn các sự kiện nội bộ khác. | Không áp dụng. |
| KPI-02 | Release có đủ 18 KPI. Bộ lọc chỉ ghi nhận sai/thiếu đã xác minh và dùng ticket liên kết cho chi phí. | OPEN. Các định nghĩa nghiệp vụ cần đổi vẫn ở backlog. | ACAD-01 PARTIAL. |

[Nhật ký SESSION-021](../project-memory/sessions/SESSION-021.md) · [Nguồn dữ liệu KPI](../requirements/KPI_DEFINITION_ALIGNMENT.md)

## Tổng hợp hiện hành trên MongoDB · SESSION-019

| Yêu cầu | Kiểm chứng kỹ thuật | Kiểm chứng nghiệp vụ | Đối chiếu học thuật |
| --- | --- | --- | --- |
| LINK-07 · TIM → RES | VERIFIED trên MongoDB replica set. Jest kiểm tra thời hạn, sai quyền và xử lý đồng thời. Edge kiểm tra thông báo, tạo ticket và dữ liệu sau restart. | VERIFIED cho nguy cơ trễ, thông báo đúng vai trò và chuyển cảnh báo thành ticket duy nhất. | Không áp dụng. |
| LINK-07 · TIM → CS | VERIFIED trên MongoDB tại SESSION-018, kiểm thử hồi quy Edge tại SESSION-019. | VERIFIED cho lời mời và khảo sát sau mua. | Giữ bảng hỏi chất lượng minh họa hiện hành. |
| LINK-07 · REL → RES, RES → REL, RES → CS, CS → cải thiện | Một số phần nền có kiểm thử. Cần kiểm thử lại từng luồng khi triển khai. | Chưa hoàn thành các điểm tự động được duyệt. | Chưa áp dụng thay đổi bảng hỏi. |
| NOTI-02 | PARTIAL trên MongoDB. Đã kiểm tra người nhận và liên kết cảnh báo giao trễ. | PARTIAL. Còn các sự kiện nội bộ khác và tổng số chưa đọc đầy đủ. | Không áp dụng. |
| KPI-01 và KPI-02 | Release MongoDB xác nhận 18 KPI có dữ liệu và báo cáo nhất quán sau restart. | KPI-02 OPEN, đang đối chiếu định nghĩa và mẫu số theo phê duyệt. | ACAD-01 PARTIAL. Ánh xạ thang đo chờ bảng hỏi chính thức. |
| RES-02, ADMIN-01 | Chưa triển khai phần bổ sung. | OPEN. | Không áp dụng. |

Các trạng thái bên dưới ghi phạm vi và checkpoint riêng của từng bằng chứng. Bằng chứng SQLite không xác nhận kết quả MongoDB. [Kiểm thử SESSION-019](../project-memory/sessions/SESSION-019.md) · [Định nghĩa KPI](../requirements/KPI_DEFINITION_ALIGNMENT.md)

## Bổ sung Phase 08-C · SESSION-018

| Yêu cầu | Trạng thái | Bằng chứng hiện hành |
| --- | --- | --- |
| LINK-07 · TIM → CS | VERIFIED cho luồng này | Jest xác minh giao thành công tạo một lời mời, chỉ khách nhận, lần cập nhật lặp không sinh lời mời và chỉ gửi được một phản hồi. Edge mở lời mời đến đúng đơn và gửi khảo sát thành công. |
| LINK-07 · Năm luồng còn lại | PARTIAL cho nhóm | Xem các luồng nền LINK-01 đến LINK-06 và kế hoạch 08-C. |
| NOTI-02 | PARTIAL | API đánh dấu tất cả đã đọc theo người nhận, UI có đường dẫn lời mời và dùng polling hiện hành. Phân phối nội bộ theo sự kiện và quyền vẫn đang mở. |
| RES-02, ADMIN-01 | NOT_IMPLEMENTED đối với phần bổ sung 08-C | Ảnh ticket và API/UI quản trị riêng chưa được triển khai trong phiên này. |

Các bằng chứng SQLite, sao lưu sang tệp và migration SQLite ở các bảng bên dưới ghi checkpoint lịch sử trước `8b4ddb8`. Vận hành hiện hành dùng MongoDB. [Nhật ký kiểm thử](../project-memory/sessions/SESSION-018.md) · [Kế hoạch](IMPLEMENTATION_PLAN_08C.md)

Ngày kiểm tra 29/11/2026, giờ Việt Nam. Cập nhật sau Phase 08-B (SESSION-009): mục CS01, mục 4 và mục 4b. Checkpoint được đối chiếu là `55f484b` (phát hành Phase 7) và HEAD `3104b6a` (chỉ thêm tài liệu). Mã nguồn tại HEAD trùng với checkpoint phát hành.

## Nguồn yêu cầu và giới hạn

Repository không lưu bản đặc tả yêu cầu ban đầu dưới dạng tệp riêng. Ma trận này đối chiếu với [Product Scope](../requirements/PRODUCT_SCOPE.md), [Project Context](../project-memory/PROJECT_CONTEXT.md), [Roadmap](../project-memory/ROADMAP.md) và danh mục kiểm tra trong yêu cầu Phase 08. Khi người dùng cung cấp đặc tả gốc hoặc chương thiết kế hệ thống của khóa luận, cần đối chiếu lại các dòng có ghi chú "cần đối chiếu".

## Quy ước

| Trạng thái      | Ý nghĩa                                                                         |
| --------------- | ------------------------------------------------------------------------------- |
| VERIFIED        | Có mã triển khai và đã kiểm chứng bằng kiểm thử hoặc thao tác thực tế phiên này |
| PARTIAL         | Có triển khai nhưng thiếu một phần hành vi đã nêu trong phạm vi                 |
| NOT_IMPLEMENTED | Không có triển khai trong mã nguồn                                              |
| BLOCKED         | Không kiểm chứng được do thiếu điều kiện ngoài workspace                        |
| OUT_OF_SCOPE    | Đã loại trừ khỏi phạm vi theo Product Scope                                     |

| Mã bằng chứng | Nguồn                                                                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| J-RES, J-TIM… | Jest `backend/test/core-data.test.cjs`, tên test theo module. Lượt chạy phiên này: 15/15 PASSED                                           |
| J-CORE        | Test tham số hóa "returns only orders in scope for %s" (sáu tài khoản, gồm khách hàng thứ hai)                                            |
| J-AUTH        | Test "disabling an account blocks login and access with its existing token" và test băm mật khẩu                                          |
| REL-T         | `npm run test:release` trên bản build production và Edge. Lượt chạy phiên này: PASSED                                                     |
| UI            | Duyệt 86 trang/hộp thoại với năm Role ở desktop 1366 px và mobile 390 px, log [ui-tour.json](evidence/session-008/ui-tour.json)           |
| S1–S6         | Kịch bản nghiệp vụ, log [scenarios.json](evidence/session-008/scenarios.json), chi tiết tại [BUSINESS_VALIDATION](BUSINESS_VALIDATION.md) |
| RC            | Sao lưu, reset bằng snapshot, khôi phục và mất kết nối backend, log [recovery.json](evidence/session-008/recovery.json)                   |
| CODE          | Đọc mã nguồn, chưa có thao tác chạy riêng                                                                                                 |
| 08B-MIG       | Phase 08-B: migration trên snapshot demo cũ, log [migration-check.json](evidence/session-009/migration-check.json)                        |
| 08B-UI        | Phase 08-B: gửi khảo sát qua form thật, kiểm tra nhãn và mã KPI, log [ui-08b.json](evidence/session-009/ui-08b.json)                      |

Mã vấn đề `ISS-xx` được mô tả tại [PHASE_008_REPORT](PHASE_008_REPORT.md#danh-sách-vấn-đề).

## 1. Portal và Role

| ID        | Chức năng                                              | File triển khai                                                                                                                  | Bằng chứng                                                           | Trạng thái | Ghi chú                                                                           |
| --------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------- |
| PORTAL-01 | Business Portal cho bốn Role nội bộ, sidebar và header | `frontend/src/layouts/business/BusinessLayout.tsx`, `frontend/src/layouts/PortalChrome.tsx`, `frontend/src/routes/AppRoutes.tsx` | UI, REL-T                                                            | VERIFIED   |                                                                                   |
| PORTAL-02 | Customer Portal ưu tiên mobile                         | `frontend/src/layouts/customer/CustomerLayout.tsx`                                                                               | UI (không tràn ngang ở 390 px), REL-T                                | VERIFIED   | Thanh điều hướng cuộn ngang trên mobile (ISS-15)                                  |
| ROLE-01   | ADMIN                                                  | `frontend/src/routes/modules.ts` (`seesModule`), các controller dùng `Roles(ADMIN, MANAGER)`                                     | UI                                                                   | PARTIAL    | Quyền giống MANAGER. Chưa có quản lý tài khoản, demo hoặc cấu hình riêng (ISS-05) |
| ROLE-02   | MANAGER: toàn bộ nghiệp vụ và KPI                      | như trên, `backend/src/shared/kpi/kpi.module.ts`                                                                                 | UI, S1–S6                                                            | VERIFIED   |                                                                                   |
| ROLE-03   | SUPPORT_STAFF: hồ sơ và đơn được phân công             | `backend/src/modules/res/res.module.ts` (`ticketScope`), `backend/src/modules/orders/orders.module.ts` (`orderScope`)            | J-RES, UI, S1, S3, S6                                                | VERIFIED   | Không xem SEC, TA, KPI. TIM chỉ đọc                                               |
| ROLE-04   | LOGISTICS_PARTNER: đơn được phân công                  | `backend/src/modules/tim/tim.module.ts`                                                                                          | J-TIM, UI, S1, S2                                                    | VERIFIED   | Chỉ thấy TIM                                                                      |
| ROLE-05   | CUSTOMER: dữ liệu cá nhân trên sáu module              | `orderScope`, các service lọc theo `userId`                                                                                      | J-CORE (hai khách hàng), UI, S1–S6                                   | VERIFIED   | Seed chỉ có một khách hàng demo                                                   |
| AUTH-01   | Đăng nhập JWT, tra tài khoản và trạng thái mỗi request | `backend/src/modules/auth/auth.module.ts`, `backend/src/modules/users/users.module.ts`                                           | J-AUTH (vô hiệu hóa tài khoản), UI (sai mật khẩu báo lỗi tiếng Việt) | VERIFIED   | Hết hạn sau 1 giờ (KI-005)                                                        |

## 2. Sáu module và 12 cặp chức năng Business ↔ Customer

| ID      | Chức năng Business ↔ Customer                                     | File triển khai                                                                                          | Bằng chứng               | Trạng thái | Ghi chú                                                                                                                          |
| ------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------ | ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| MOD-RES | Module Hỗ trợ khách hàng                                          | `backend/src/modules/res/res.module.ts`, `frontend/src/features/service/SupportPage.tsx`                 | J-RES, UI, S1, S3        | VERIFIED   |                                                                                                                                  |
| RES01   | Hỗ trợ chủ động và ticket ↔ gửi yêu cầu, bằng chứng, trao đổi     | như trên                                                                                                 | S1, S3                   | PARTIAL    | Bằng chứng chỉ ở dạng văn bản có nhãn, chưa tải ảnh (ISS-03). Thông báo chủ động gửi thủ công (ISS-06)                           |
| RES02   | Phục hồi, chi phí và duyệt ↔ chọn phương án, theo dõi             | như trên                                                                                                 | J-RES, S1, S3            | VERIFIED   | Chọn trước khi duyệt bị chặn (404). Ba loại phương án: Đổi trả, Gửi bổ sung, Hoàn tiền (ISS-22)                                  |
| MOD-REL | Module Độ tin cậy đơn hàng                                        | `backend/src/modules/rel/rel.module.ts`, `frontend/src/features/service/ReliabilityPage.tsx`             | J-REL, UI, S2, S3        | VERIFIED   |                                                                                                                                  |
| REL01   | Kiểm chứng đơn ↔ kiểm tra và yêu cầu điều chỉnh                   | như trên, chặn vận chuyển tại `tim.module.ts` (`addEvent`)                                               | J-REL, S2                | VERIFIED   | Điều chỉnh do khách khởi tạo. SKU không thuộc nội dung điều chỉnh                                                                |
| REL02   | Chất lượng nhà bán ↔ xác nhận đúng hoặc báo sai/thiếu             | như trên (`sellers`, `receipt`)                                                                          | J-REL, S3                | VERIFIED   | Báo sai không tự mở hồ sơ RES và không báo cho nội bộ (ISS-02, ISS-06)                                                           |
| MOD-SEC | Module An toàn và riêng tư                                        | `backend/src/modules/sec/sec.module.ts`, `frontend/src/features/service/SecurityPage.tsx`                | J-SEC, UI, S4            | VERIFIED   |                                                                                                                                  |
| SEC01   | Chính sách, đồng ý dữ liệu ↔ xem mục đích, quản lý đồng ý         | như trên                                                                                                 | J-SEC, S4                | VERIFIED   | Mục đích thiết yếu không cho thay đổi (404)                                                                                      |
| SEC02   | Xác minh sự cố ↔ báo cáo, theo dõi                                | như trên                                                                                                 | J-SEC, S4                | VERIFIED   | Bỏ bước xác minh bị chặn (409). Khách thấy kết quả khi mở trang, không có thông báo (ISS-06)                                     |
| MOD-TIM | Module Vận chuyển                                                 | `backend/src/modules/tim/tim.module.ts`, `frontend/src/features/service/ShipmentPage.tsx`                | J-TIM, UI, S1, S2        | VERIFIED   |                                                                                                                                  |
| TIM01   | Hành trình, ETA, nguy cơ trễ ↔ theo dõi, ngày cần nhận            | như trên (`list`, `setDate`, `addEvent`)                                                                 | J-TIM, S1                | VERIFIED   | Cập nhật ETA thủ công không gửi thông báo. Cho phép giao đơn chưa có ETA (ISS-12)                                                |
| TIM02   | Điều phối, so sánh giao nhận ↔ chọn hoặc đổi phương thức          | như trên (`requestMethod`, `reviewMethod`)                                                               | J-TIM, S1                | VERIFIED   | Duyệt đổi phương thức cập nhật ETA và báo khách                                                                                  |
| MOD-TA  | Module Thông tin sản phẩm                                         | `backend/src/modules/ta/ta.module.ts`, `backend/src/modules/ta/image.ts`, `ProductQualityPage.tsx`       | J-TA, UI, S5             | VERIFIED   |                                                                                                                                  |
| TA01    | Kiểm duyệt kỹ thuật/thủ công, bản địa hóa ↔ xem nội dung đã duyệt | như trên (`upload`, `review`, `image`)                                                                   | J-TA, S5, REL-T          | VERIFIED   | Ảnh 320 × 240 bị chặn công bố (409); khách không đọc được ảnh nháp (404)                                                         |
| TA02    | Quản lý trải nghiệm trực quan ↔ phản hồi hình ảnh                 | như trên (`createVersion`, `activate`, `feedback`)                                                       | J-TA, S5                 | VERIFIED   |                                                                                                                                  |
| MOD-CS  | Module Đánh giá dịch vụ                                           | `backend/src/modules/cs/cs.module.ts`, `backend/src/modules/cs/questionnaire.ts`, `SatisfactionPage.tsx` | J-CS, UI, S1, S6         | VERIFIED   |                                                                                                                                  |
| CS01    | Khảo sát và thống kê 25 biến quan sát ↔ đánh giá                  | như trên                                                                                                 | J-CS, S1, S6, UI, 08B-UI | VERIFIED   | Bảng hỏi minh họa `DEMO-2026-11` được gắn nhãn trên Customer và Business; thay bằng bảng hỏi chính thức khi có (BACKLOG ACAD-01) |
| CS02    | Phân loại và cải thiện ↔ gửi, theo dõi góp ý                      | như trên                                                                                                 | J-CS, S6                 | VERIFIED   | Góp ý không gắn đơn chỉ Manager/Admin xử lý                                                                                      |

## 3. Liên thông giữa các module

| ID      | Luồng                                                       | Triển khai                                                             | Bằng chứng | Trạng thái | Ghi chú                                                           |
| ------- | ----------------------------------------------------------- | ---------------------------------------------------------------------- | ---------- | ---------- | ----------------------------------------------------------------- |
| LINK-01 | REL kiểm chứng khớp là điều kiện để TIM chuyển vận chuyển   | `tim.module.ts` (`addEvent` điều kiện `verification` và `corrections`) | J-REL, S2  | VERIFIED   |                                                                   |
| LINK-02 | TIM nguy cơ trễ → RES cảnh báo chủ động                     | Cờ `lateRisk` trong TIM, thông báo chủ động thủ công trong RES         | S1         | PARTIAL    | Không có cảnh báo tự động hoặc danh sách đơn có nguy cơ trong RES |
| LINK-03 | REL báo sai/thiếu → RES phục hồi → REL3, chất lượng nhà bán | Hai thao tác độc lập; REL3 nối qua đơn trong truy vấn KPI              | S3         | PARTIAL    | Khách phải tự mở hồ sơ RES sau khi báo sai                        |
| LINK-04 | RES hoàn tất → CS khảo sát sau hỗ trợ                       | `cs.module.ts` (`surveys`, `submit`)                                   | J-CS, S1   | VERIFIED   | Không có nhắc khảo sát trên hồ sơ đã hoàn tất (ISS-21)            |
| LINK-05 | Hoạt động nghiệp vụ → 18 KPI                                | `kpi.module.ts` đọc trực tiếp MongoDB                                   | S1–S6      | VERIFIED   | Báo cáo trực tiếp, không lưu snapshot theo kỳ                     |
| LINK-06 | CS góp ý → phân loại theo module → nhiệm vụ cải thiện       | `cs.module.ts`                                                         | S6         | VERIFIED   | Nhiệm vụ không liên kết sang module được phân loại                |

## 4. Mười tám KPI

Từ Phase 08-B, mã KPI có dạng `KPI_<module><số>` để tách khỏi mã biến quan sát (ví dụ RES1). Mọi KPI có trong `backend/src/shared/kpi/catalog.ts` và được tính tại `backend/src/shared/kpi/kpi.module.ts`. Bằng chứng chung: J-KPI (18 giá trị có fixture), REL-T (18 giá trị khác `null` trên bản build), S1–S6 (giá trị thay đổi theo thao tác, xem [BUSINESS_VALIDATION](BUSINESS_VALIDATION.md#tổng-hợp-kpi-trước-và-sau)).

| ID        | Tên trong ứng dụng                       | Nguồn dữ liệu                                           | Trạng thái | Ghi chú cần đối chiếu                                              |
| --------- | ---------------------------------------- | ------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| KPI_RES01 | Tỷ lệ cập nhật chủ động                  | Thông báo có cờ chủ động / đơn tạo trong kỳ             | VERIFIED   | Mẫu số là mọi đơn, kể cả đơn không có sự cố                        |
| KPI_RES02 | Tỷ lệ cung cấp phương án thay thế        | Hồ sơ có phương án đã duyệt/chọn/từ chối                | VERIFIED   |                                                                    |
| KPI_RES03 | Số lần liên hệ trung bình                | Tin nhắn của khách / hồ sơ                              | VERIFIED   |                                                                    |
| KPI_REL01 | Tỷ lệ giao đúng lần đầu                  | Phản hồi nhận hàng                                      | VERIFIED   |                                                                    |
| KPI_REL02 | Tỷ lệ sai sót đơn hàng                   | Phản hồi sai/thiếu                                      | VERIFIED   |                                                                    |
| KPI_REL03 | Chi phí khắc phục sai sót                | Phương án đã chọn trên hồ sơ hoàn tất của đơn sai/thiếu | VERIFIED   | Chi phí là giá trị nhập tay, mô phỏng                              |
| KPI_SEC01 | Tỷ lệ truy cập đúng phạm vi được rà soát | Lượt rà soát thủ công                                   | VERIFIED   | Dữ liệu nhập tay, không đo truy cập thực tế (ADR-023)              |
| KPI_SEC02 | Số vụ vi phạm đã xác minh                | Báo cáo sự cố đã kết luận                               | VERIFIED   |                                                                    |
| KPI_SEC03 | Điểm cảm nhận an toàn                    | Biến quan sát SEC2 theo mã, bảng hỏi đang dùng          | VERIFIED   | Biến nguồn cần xác nhận khi có bảng hỏi chính thức                 |
| KPI_TIM01 | Tỷ lệ giao đúng hạn                      | Đơn có ETA và ngày giao                                 | VERIFIED   | Dùng ETA hiện hành, không lưu ETA cam kết ban đầu (KI-008, ISS-12) |
| KPI_TIM02 | Độ lệch chuẩn thời gian giao             | Số ngày tạo đơn đến giao, tối thiểu hai đơn             | VERIFIED   |                                                                    |
| KPI_TIM03 | Điểm phù hợp nhu cầu                     | Biến quan sát TIM4 theo mã, bảng hỏi đang dùng          | VERIFIED   | Biến nguồn cần xác nhận khi có bảng hỏi chính thức                 |
| KPI_TA01  | Tỷ lệ hình ảnh đạt chuẩn                 | Bản nội dung đạt 640 × 480 px / bản đã tải              | VERIFIED   | Bản bị từ chối vẫn được tính vào mẫu số                            |
| KPI_TA02  | Tỷ lệ bản địa hóa đạt chuẩn              | Kết quả duyệt bản địa hóa                               | VERIFIED   |                                                                    |
| KPI_TA03  | Điểm tính hữu hình                       | Biến quan sát TA1–TA5 theo mã, bảng hỏi đang dùng       | VERIFIED   | Biến nguồn cần xác nhận khi có bảng hỏi chính thức                 |
| KPI_CS01  | CSAT                                     | Khảo sát sau mua và sau hỗ trợ điểm 4–5                 | VERIFIED   |                                                                    |
| KPI_CS02  | CES                                      | Điểm dễ xử lý sau hỗ trợ, 5 là dễ nhất                  | VERIFIED   | Thang CES cần đối chiếu với định nghĩa trong khóa luận             |
| KPI_CS03  | Điểm hài lòng tổng thể                   | Câu hài lòng tổng thể của bảng hỏi đang dùng            | VERIFIED   | Một câu duy nhất cho biến phụ thuộc (xem ACADEMIC_ALIGNMENT)       |

## 4b. Đối chiếu học thuật (Phase 08-B)

| ID      | Chức năng                                                                                                            | File triển khai                                                                                    | Bằng chứng                                | Trạng thái |
| ------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------- | ---------- |
| ACAD-01 | Gắn nhãn "Bảng hỏi minh họa" ở form khảo sát, bảng biến quan sát và Báo cáo KPI                                      | `questionnaire.ts`, `SatisfactionPage.tsx`, `KpiPage.tsx`                                          | 08B-UI                                    | VERIFIED   |
| ACAD-02 | Bảng hỏi có mã phiên bản; câu trả lời lưu theo mã biến cùng phiên bản; từ chối bộ mã sai (400) và phiên bản cũ (409) | `questionnaire.ts`, `cs.module.ts`, `schema.prisma`, migration `20261129000400_academic_alignment` | J-CS, 08B-MIG, 08B-UI                     | VERIFIED   |
| ACAD-03 | Mã KPI vận hành `KPI_…` tách khỏi mã biến nghiên cứu                                                                 | `catalog.ts`, `kpi.module.ts`, `KpiPage.tsx`                                                       | J-KPI (mã `RES1` trả 404), 08B-UI         | VERIFIED   |
| ACAD-04 | KPI dựa trên khảo sát đọc biến theo mã khai báo, không theo vị trí                                                   | `catalog.ts` (`variables`), `kpi.module.ts` (`variableScore`)                                      | J-KPI (khóa lưu theo thứ tự đảo), 08B-MIG | VERIFIED   |
| ACAD-05 | Chuyển câu trả lời dạng mảng và ngưỡng KPI mã cũ, không mất dữ liệu                                                  | migration `20261129000400_academic_alignment`                                                      | 08B-MIG (18 KPI trùng khớp trước và sau)  | VERIFIED   |

## 5. CRUD, thông báo, trao đổi và quyền dữ liệu

| ID      | Chức năng                                                                          | File triển khai                                                                         | Bằng chứng                              | Trạng thái      | Ghi chú                                                                                               |
| ------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------- |
| CRUD-01 | Tạo và đọc bản ghi nghiệp vụ (ticket, phương án, đánh giá, góp ý, sự cố, nội dung) | Sáu module nghiệp vụ                                                                    | S1–S6                                   | VERIFIED        |                                                                                                       |
| CRUD-02 | Cập nhật theo quy trình (duyệt, trạng thái, ETA, đồng ý)                           | Các endpoint `POST …/review`, `…/update`, `…/eta`                                       | S1–S6                                   | VERIFIED        | API chỉ dùng GET/POST; không có PATCH/PUT                                                             |
| CRUD-03 | Quản lý dữ liệu nền: đơn, sản phẩm, nhà bán, khách hàng                            | Chỉ có seed `backend/prisma/seed.ts`, `demo.ts`                                         | CODE                                    | NOT_IMPLEMENTED | Không tạo, sửa hoặc xóa qua UI/API. Cần đối chiếu đặc tả gốc (ISS-09)                                 |
| CRUD-04 | Xóa bản ghi                                                                        | Không có endpoint DELETE                                                                | CODE                                    | NOT_IMPLEMENTED | Phù hợp lưu vết nghiệp vụ; cần xác nhận với đặc tả                                                    |
| NOTI-01 | Thông báo cho khách hàng theo đơn                                                  | `res.module.ts` (`notify`), `tim.module.ts`, `rel.module.ts`, `notifications.module.ts` | S1 (7 thông báo), UI                    | VERIFIED        | Đánh dấu đã đọc hoạt động                                                                             |
| NOTI-02 | Thông báo cho người dùng nội bộ                                                    | Không có tạo thông báo với người nhận nội bộ                                            | S1–S6 (0 thông báo cho bốn Role nội bộ) | NOT_IMPLEMENTED | Nút Thông báo trên Business Portal luôn trống (ISS-02)                                                |
| MSG-01  | Trao đổi trong hồ sơ hỗ trợ                                                        | `res.module.ts` (`message`)                                                             | J-RES, S1, S3                           | VERIFIED        | Khóa trao đổi khi hồ sơ đã hoàn tất                                                                   |
| ACL-01  | Phạm vi đơn theo sở hữu và phân công                                               | `orders.module.ts` (`orderScope`)                                                       | J-CORE, J-TIM, S2                       | VERIFIED        | Nhân viên không phân công nhận 404 khi kiểm chứng CC-1003                                             |
| ACL-02  | SEC, TA, KPI chỉ cho Admin/Manager                                                 | `Roles` trên controller                                                                 | J-SEC, J-KPI, S4 (Support 403), UI      | VERIFIED        |                                                                                                       |
| ACL-03  | Guard giao diện theo Role và portal                                                | `AppRoutes.tsx` (`Protected`, `ModulePage`), `KpiPage.tsx`                              | UI, REL-T                               | VERIFIED        | Logistics mở `/business/kpi` nhận thông báo không có quyền; mở `/customer` được chuyển về `/business` |
| ACL-04  | Vô hiệu hóa tài khoản chặn token đã cấp                                            | `users.module.ts`, `JwtGuard`                                                           | J-AUTH                                  | VERIFIED        | Không có giao diện vô hiệu hóa (ISS-05)                                                               |

## 6. Vận hành demo, lưu trữ và khôi phục

| ID      | Chức năng                                | File triển khai                                                               | Bằng chứng | Trạng thái      | Ghi chú                                                                    |
| ------- | ---------------------------------------- | ----------------------------------------------------------------------------- | ---------- | --------------- | -------------------------------------------------------------------------- |
| DEMO-01 | Reset Demo                               | Chuẩn bị database MongoDB riêng từ backup; Reset trong ứng dụng đang mở | RC         | PARTIAL         | Seed chỉ thêm dữ liệu còn thiếu, không đưa về ban đầu (ISS-04)             |
| DEMO-02 | Dữ liệu demo đủ mẫu cho 18 KPI           | `backend/prisma/demo.ts`                                                      | REL-T, UI  | VERIFIED        | Một số bản ghi demo thiếu mốc hành trình và kiểm chứng (ISS-11)            |
| DATA-01 | Lưu trữ bền vững MongoDB                  | `backend/src/database/database.module.ts`, kiểm thử restart                          | REL-T, RC  | VERIFIED        |                                                                            |
| DATA-02 | Sao lưu khi ứng dụng đang chạy           | `scripts/database.mjs`, `scripts/copy-db.mjs`                                 | REL-T, RC  | VERIFIED        | Từ chối ghi đè tệp đích                                                    |
| DATA-03 | Khôi phục sang tệp mới và chạy lại       | như trên, [Runbook](../operations/DEPLOYMENT.md)                              | REL-T, RC  | VERIFIED        | Bản khôi phục cho cùng trạng thái đơn và số hồ sơ                          |
| DATA-04 | Chạy local cùng origin                   | `backend/src/main.ts`, `backend/src/config/frontend.ts`                       | REL-T, UI  | VERIFIED        | Cần khởi động lại backend sau mỗi lần build frontend (ISS-10)              |
| DATA-05 | Giao diện phục hồi khi backend tạm ngừng | `frontend/src/components/State.tsx`, `operations.tsx`                         | RC         | VERIFIED        | Mỗi khối có nút Thử lại riêng (ISS-20)                                     |
| DEP-01  | Triển khai trên máy chủ bên ngoài        | Runbook                                                                       | —          | BLOCKED         | Chưa có máy chủ, tên miền, TLS                                             |
| EVID-01 | Tải ảnh bằng chứng trong RES             | Chưa có; TA đã có cơ chế multipart và BLOB                                    | CODE, S3   | NOT_IMPLEMENTED | Đề xuất tái sử dụng tại [BACKLOG](../project-memory/BACKLOG.md) mục RES-02 |

## 7. Ngoài phạm vi

| ID     | Nội dung                                                            | Trạng thái   |
| ------ | ------------------------------------------------------------------- | ------------ |
| OOS-01 | AI, OCR, LLM, phân tích ảnh tự động                                 | OUT_OF_SCOPE |
| OOS-02 | Bán hàng, thanh toán thật, kết nối sàn, vận tải và GPS thật         | OUT_OF_SCOPE |
| OOS-03 | Microservices, SaaS, hạ tầng production phức tạp, đăng ký công khai | OUT_OF_SCOPE |

## Tổng hợp

| Nhóm                   | VERIFIED | PARTIAL | NOT_IMPLEMENTED | BLOCKED |
| ---------------------- | -------- | ------- | --------------- | ------- |
| Portal, Role, Auth     | 7        | 1       | 0               | 0       |
| Module và 12 cặp       | 17       | 1       | 0               | 0       |
| Đối chiếu học thuật    | 5        | 0       | 0               | 0       |
| Liên thông             | 4        | 2       | 0               | 0       |
| 18 KPI                 | 18       | 0       | 0               | 0       |
| CRUD, thông báo, quyền | 8        | 0       | 3               | 0       |
| Vận hành và dữ liệu    | 6        | 1       | 1               | 1       |

KPI được ghi VERIFIED về mặt tính toán trên dữ liệu demo. Tính phù hợp học thuật của định nghĩa KPI và bảng hỏi được xử lý riêng tại [ACADEMIC_ALIGNMENT](ACADEMIC_ALIGNMENT.md).


## Phase 08-D vòng 2 · SESSION-032

| Hạng mục | Triển khai | Bằng chứng |
| --- | --- | --- |
| UX-01 / ISS-15 | Bảng desktop và thẻ mobile cho TIM, REL, RES. Form mở theo thao tác và đóng sau khi ghi thành công. | Bản chụp trước/sau và Release Edge. |
| UX-01 / ISS-16 | Hộp xác nhận mô tả thao tác, đối tượng và hệ quả. Một thao tác ghi đang xử lý có khóa gửi lặp. | Release Edge kiểm tra hủy, giữ dữ liệu và gửi lặp. |
| UX-01 / NOTI-02 / ISS-02 | Dropdown, trung tâm thông báo, phân trang và lọc theo người nhận. Liên kết đi qua định tuyến và quyền của hồ sơ đích. | Jest kiểm tra phạm vi và phân trang. Release Edge kiểm tra đánh dấu và đi đến hồ sơ. |
| UX-01 / ISS-20 | Hiển thị dữ liệu cache và cảnh báo khi làm mới thất bại. Lỗi tải ban đầu có nút thử lại. | Release Edge mô phỏng lỗi truy vấn và lỗi ghi. |
| UX-01 / ISS-21 | Lịch sử khảo sát ghi mã đơn, hồ sơ hỗ trợ liên quan, loại, thời điểm, trạng thái, điểm và phiên bản. | Bản chụp lịch sử khảo sát và Release Edge. |
| UX-01 / ISS-23 | Việt hóa nhãn nghiệp vụ, giải thích CSAT, CES và hiển thị Chưa đủ dữ liệu. | Bản chụp trước/sau. |

Kết quả thực chạy và giới hạn nghiệm thu ghi trong [SESSION-032](../project-memory/sessions/SESSION-032.md).


## Phase 08-E · SESSION-033

- DEMO-01 / ISS-04 PARTIAL. Lệnh `demo:reset` tạo bản MongoDB local mới từ snapshot đã hoàn tất, gồm dữ liệu và chỉ mục. Reset tại cổng quản trị còn mở.
- DEMO-02 / ISS-11. Snapshot mới có kiểm chứng trước khi giao và mốc giao khớp thời điểm hoàn tất trên cả ba đơn đã giao. Đối chiếu trực tiếp hai lần phục hồi trong [SESSION-033](../project-memory/sessions/SESSION-033.md).


## Phase 08-E · SESSION-034

- DEMO-01 / ISS-04. Admin mở Reset Demo từ Dữ liệu nền, xác nhận và nhận tên database mới từ snapshot được cấu hình. Đổi kết nối hoạt động qua cấu hình môi trường.
- ISS-14. Ô nhập ngày dùng kiểu ngày/tháng/năm và kiểm tra lịch. Dữ liệu gửi tiếp tục dùng ISO.
- DEP-02. Đã bàn giao cấu hình Node 24, workspace build, URL API và CORS. Kiểm tra hosting thật còn mở.
