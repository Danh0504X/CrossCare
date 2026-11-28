# Kiểm chứng nghiệp vụ đầu cuối · Phase 08

Ngày chạy 29/11/2026, giờ Việt Nam. Kết quả: **6/6 kịch bản đạt kết quả mong đợi về chức năng**, 88 lời gọi API, 0 kết quả ngoài mong đợi. Các khoảng trống liên thông được ghi ở từng kịch bản và tổng hợp tại [PHASE_008_REPORT](PHASE_008_REPORT.md).

## Phương pháp

- Môi trường: bản build production chạy cùng origin trên `127.0.0.1`, SQLite mới trong thư mục tạm của phiên, đã chạy migration, `db:seed` và `db:seed:demo`. Database phát triển `backend/prisma/dev.db` không bị tác động.
- Thao tác: gọi đúng các endpoint REST mà biểu mẫu trong portal sử dụng, bằng token của từng Role. Sau đó đăng nhập Edge và chụp trang kết quả để đối chiếu hiển thị.
- Mỗi bước ghi mã HTTP thực tế. Các bước kiểm tra chặn có mã mong đợi 403, 404 hoặc 409 được tính là đạt khi trả đúng mã đó.
- Log đầy đủ: [scenarios.json](evidence/session-008/scenarios.json). Ảnh chụp: thư mục [evidence/session-008](evidence/session-008/).

Giới hạn: phần nhập liệu dùng API thay cho thao tác gõ trên form; form đã được kiểm tra hiển thị và bố cục trong [UI_UX_AUDIT](UI_UX_AUDIT.md). Kịch bản chạy một lần trên dữ liệu demo, vì vậy dữ liệu như `CC-1003` và `CC-1002` cần reset trước buổi trình diễn ([DEMO_RUNBOOK](DEMO_RUNBOOK.md#4-reset-giữa-các-lần-diễn-tập)).

## Dữ liệu đầu vào chung

| Dữ liệu        | Trạng thái ban đầu                                                                       |
| -------------- | ---------------------------------------------------------------------------------------- |
| `CC-1001`      | Đang vận chuyển, ETA 30/11/2026, phân công Support và Logistics, không có mốc hành trình |
| `CC-1002`      | Đã giao 27/11/2026, phân công Support, chưa có phản hồi nhận hàng                        |
| `CC-1003`      | Đã xác nhận, phân công Logistics, chưa kiểm chứng                                        |
| `DEMO-701/702` | Đã giao, có phản hồi nhận hàng, hồ sơ hỗ trợ và khảo sát mẫu                             |
| Nhà bán        | Kumo Goods, 2 phản hồi nhận hàng (1 đúng, 1 thiếu), mức "Mẫu còn ít"                     |

## S1 · Giao trễ → cảnh báo → hỗ trợ → khách chọn phương án → hoàn tất → khảo sát → KPI

| #   | Role      | Thao tác                                                                  | Mong đợi                                | Thực tế                                       |
| --- | --------- | ------------------------------------------------------------------------- | --------------------------------------- | --------------------------------------------- |
| 1   | Customer  | Lưu ngày cần nhận 29/11/2026 cho `CC-1001` (TIM)                          | Lưu thành công                          | 201                                           |
| 2   | Support   | Xem TIM                                                                   | Đơn được gắn cờ nguy cơ trễ             | `lateRisk = true`, `stalled = true`           |
| 3   | Support   | Gửi thông báo chủ động cho `CC-1001` (RES)                                | Khách nhận thông báo                    | 201, khách có thông báo                       |
| 4   | Customer  | Yêu cầu đổi sang giao Nhanh (TIM02)                                       | Tạo yêu cầu chờ duyệt                   | 201                                           |
| 5   | Logistics | Duyệt yêu cầu                                                             | ETA cập nhật, khách được báo            | 201, thông báo "đã được duyệt"                |
| 6   | Customer  | Tạo yêu cầu hỗ trợ                                                        | Hồ sơ tự gán nhân viên phụ trách đơn    | 201, phụ trách "Nhân viên CSKH"               |
| 7   | Support   | Trả lời và đề xuất Hoàn tiền 30.000 đ                                     | Phương án chờ duyệt                     | 201, 201                                      |
| 8   | Customer  | Chọn phương án trước khi được duyệt                                       | Bị chặn                                 | 404 "Phương án không khả dụng"                |
| 9   | Manager   | Duyệt phương án                                                           | Khách được báo có phương án             | 201                                           |
| 10  | Customer  | Chọn phương án                                                            | Hồ sơ chuyển "Đã chọn phương án"        | 201                                           |
| 11  | Support   | Hoàn tất xử lý giả lập                                                    | Hồ sơ hoàn tất, khách được báo          | 201                                           |
| 12  | Customer  | Gửi khảo sát sau hỗ trợ (5 điểm hài lòng, 4 điểm dễ xử lý), gửi lại lần 2 | Lần 1 lưu, lần 2 bị chặn                | 201, 409 "Bạn đã gửi khảo sát này"            |
| 13  | Manager   | Xem báo cáo KPI                                                           | RES1, RES2, RES3, CS1, CS2 cập nhật mẫu | RES1 20% → 40%, RES2 mẫu 1 → 2, CS2 mẫu 1 → 2 |

Kết quả: **ĐẠT**. Khách nhận 6 thông báo mới trong luồng. Ảnh: [scenario-s1-s3-customer-res.png](evidence/session-008/scenario-s1-s3-customer-res.png), [scenario-s1-s2-customer-tim.png](evidence/session-008/scenario-s1-s2-customer-tim.png).

Khoảng trống: Bước 2→3 do người vận hành tự nhận biết; RES không tự cảnh báo khi TIM có nguy cơ trễ. Nhân viên không nhận thông báo khi khách tạo hồ sơ hoặc chọn phương án (ISS-02, ISS-06). Loại phương án không có "nâng cấp giao nhanh" hoặc "voucher" nên dùng Hoàn tiền (ISS-22).

## S2 · REL phát hiện sai SKU → chặn bàn giao → điều chỉnh → kiểm chứng lại

| #   | Role      | Thao tác                                                     | Mong đợi                          | Thực tế                                                                        |
| --- | --------- | ------------------------------------------------------------ | --------------------------------- | ------------------------------------------------------------------------------ |
| 1   | Manager   | Đối chiếu `CC-1003` với SKU thực tế `BAG` (đúng là `BOTTLE`) | Không khớp, khách được báo        | 201, `matches = false`                                                         |
| 2   | Logistics | Ghi mốc "Đang vận chuyển"                                    | Bị chặn                           | 409 "Cần xử lý yêu cầu điều chỉnh và kiểm chứng đơn khớp trước khi vận chuyển" |
| 3   | Support   | Đối chiếu đơn không được phân công                           | Bị chặn theo phạm vi              | 404                                                                            |
| 4   | Customer  | Yêu cầu điều chỉnh biến thể "Xanh rêu"                       | Yêu cầu chờ duyệt                 | 201                                                                            |
| 5   | Logistics | Thử bàn giao lần 2                                           | Vẫn bị chặn                       | 409                                                                            |
| 6   | Manager   | Duyệt điều chỉnh                                             | Kết quả đối chiếu cũ hết hiệu lực | 201                                                                            |
| 7   | Manager   | Đối chiếu lại `BOTTLE`, "Xanh rêu", 1, `REF-CC-1003`         | Khớp                              | 201, `matches = true`                                                          |
| 8   | Logistics | Ghi "Đang vận chuyển" rồi "Đã giao"                          | Thành công                        | 201, 201, trạng thái cuối `DELIVERED`                                          |

Kết quả: **ĐẠT**. Ảnh: [scenario-s2-s3-manager-rel.png](evidence/session-008/scenario-s2-s3-manager-rel.png).

Khoảng trống: Business không tự khởi tạo điều chỉnh, chỉ đối chiếu lại; trường SKU không nằm trong nội dung điều chỉnh vì SKU thuộc sản phẩm của đơn. `CC-1003` không có ETA nên được giao mà không vào mẫu TIM1 (ISS-12).

## S3 · Khách nhận sai hàng → phản ánh → xác minh → phục hồi → cập nhật chất lượng nhà bán

| #   | Role             | Thao tác                                                          | Mong đợi                                  | Thực tế                                                                       |
| --- | ---------------- | ----------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------- |
| 1   | Customer         | Gửi kết quả nhận hàng "Sai hàng" cho `CC-1002`                    | Lưu một kết quả cho đơn                   | 201                                                                           |
| 2   | Manager, Support | Kiểm tra thông báo                                                | Nội bộ được báo phản ánh                  | **0 thông báo** (ISS-02)                                                      |
| 3   | Customer         | Tạo hồ sơ RES, đánh dấu bằng chứng (mô tả bằng chữ)               | Hồ sơ mở, gán Support                     | 201                                                                           |
| 4   | Support          | Ghi kết quả xác minh có nhãn bằng chứng, đề xuất Đổi trả 60.000 đ | Phương án chờ duyệt                       | 201, 201                                                                      |
| 5   | Manager          | Duyệt; Customer chọn; Support hoàn tất                            | Hồ sơ hoàn tất                            | 201, 201, 201                                                                 |
| 6   | Manager          | Xem chất lượng nhà bán                                            | Tăng số phản hồi sai, cập nhật mức rủi ro | Phản hồi 2 → 3, sai 0 → 1, tỷ lệ lỗi 50% → 66,7%, "Mẫu còn ít" → "Rủi ro cao" |
| 7   | Manager          | Xem KPI                                                           | REL1, REL2, REL3 thay đổi                 | REL1 50% → 33,3%; REL2 50% → 66,7%; REL3 30.000 → 90.000 đ                    |

Kết quả: **ĐẠT** về dữ liệu và chỉ số. Ảnh: [scenario-s1-s3-customer-res.png](evidence/session-008/scenario-s1-s3-customer-res.png).

Khoảng trống: Không có liên kết tự động từ phản ánh sai hàng sang hồ sơ RES; khách phải tự mở hồ sơ. Bằng chứng không có ảnh (ISS-03).

## S4 · SEC cập nhật đồng ý → báo cáo sự cố → xác minh và phản hồi

| #   | Role     | Thao tác                                                     | Mong đợi                      | Thực tế                                             |
| --- | -------- | ------------------------------------------------------------ | ----------------------------- | --------------------------------------------------- |
| 1   | Customer | Xem chính sách                                               | Ba mục đích, một mục bắt buộc | ANALYTICS, SERVICE (bắt buộc), UPDATES; phiên bản 1 |
| 2   | Customer | Đồng ý rồi rút đồng ý "Đo lường chất lượng"                  | Lưu lựa chọn cuối             | 201, 201; Manager thấy 0 đồng ý, 1 từ chối          |
| 3   | Customer | Thay đổi mục đích "Vận hành dịch vụ"                         | Bị chặn                       | 404                                                 |
| 4   | Customer | Báo cáo sự cố "Nhận email lạ chứa mã đơn"                    | Trạng thái "Đã tiếp nhận"     | 201                                                 |
| 5   | Support  | Đọc danh sách sự cố                                          | Không có quyền                | 403                                                 |
| 6   | Manager  | Kết luận "Đã xác minh" khi chưa bắt đầu xác minh             | Bị chặn                       | 409                                                 |
| 7   | Manager  | Bắt đầu xác minh, sau đó kết luận "Đã xác minh" kèm phản hồi | Lưu theo thứ tự               | 201, 201                                            |
| 8   | Customer | Xem báo cáo của mình                                         | Thấy trạng thái và phản hồi   | "Đã xác minh", nội dung phản hồi hiển thị           |
| 9   | Manager  | Xem KPI                                                      | SEC2 tăng                     | 0 → 1 vụ, trạng thái chuyển "Chưa đạt"              |

Kết quả: **ĐẠT**. Ảnh: [scenario-s4-customer-sec.png](evidence/session-008/scenario-s4-customer-sec.png), [scenario-s4-manager-sec.png](evidence/session-008/scenario-s4-manager-sec.png).

Khoảng trống: Khách không nhận thông báo khi sự cố đổi trạng thái; nội bộ không được báo khi có sự cố mới (ISS-02).

## S5 · TA tải ảnh → kiểm duyệt → xuất bản → khách xem và phản ánh

| #   | Role     | Thao tác                                               | Mong đợi                    | Thực tế                                            |
| --- | -------- | ------------------------------------------------------ | --------------------------- | -------------------------------------------------- |
| 1   | Manager  | Tải ảnh PNG 320 × 240 cho sản phẩm `CASE`, thử công bố | Bị chặn vì dưới 640 × 480   | 201 tải; 409 "Ảnh chưa đạt độ phân giải tối thiểu" |
| 2   | Manager  | Từ chối bản nháp trên                                  | Lưu kết quả từ chối         | 201                                                |
| 3   | Manager  | Tải ảnh PNG 800 × 600 với nội dung tiếng Việt          | Bản nháp mới                | 201                                                |
| 4   | Customer | Đọc ảnh bản nháp                                       | Không thấy                  | 404                                                |
| 5   | Manager  | Duyệt công bố, đánh dấu bản địa hóa đạt                | Công bố                     | 201                                                |
| 6   | Customer | Xem danh mục và ảnh                                    | Thấy nội dung mới           | "Hộp phụ kiện đa năng", ảnh 200                    |
| 7   | Customer | Đánh giá 3/5, vấn đề "Nội dung khó hiểu"               | Lưu phản hồi theo phiên bản | 201; Manager thấy 1 phản hồi, TB 3, 1 khó hiểu     |

Kết quả: **ĐẠT**. TA1 giảm từ 100% xuống 66,7% vì bản bị từ chối vẫn được tính trong mẫu số. Ảnh: [scenario-s5-customer-ta.png](evidence/session-008/scenario-s5-customer-ta.png), [scenario-s5-manager-ta.png](evidence/session-008/scenario-s5-manager-ta.png).

## S6 · CS thu thập phản hồi → phân loại → nhiệm vụ cải thiện → cập nhật kết quả

| #   | Role     | Thao tác                                                       | Mong đợi                               | Thực tế                 |
| --- | -------- | -------------------------------------------------------------- | -------------------------------------- | ----------------------- |
| 1   | Customer | Gửi góp ý gắn `CC-1001` "Muốn được báo trễ sớm hơn"            | Lưu góp ý                              | 201                     |
| 2   | Support  | Tạo nhiệm vụ trước khi phân loại                               | Bị chặn                                | 409                     |
| 3   | Support  | Phân loại "Vận chuyển" kèm phản hồi, tạo nhiệm vụ, ghi kết quả | Lưu theo thứ tự                        | 201, 201, 201           |
| 4   | Customer | Gửi góp ý chung không gắn đơn                                  | Lưu; chỉ Manager/Admin xử lý           | 201; Support không thấy |
| 5   | Customer | Xem góp ý                                                      | Thấy nhóm, phản hồi, nhiệm vụ, kết quả | Đầy đủ                  |
| 6   | Customer | Khảo sát sau mua cho `CC-1002`, 3 điểm                         | CS1 thay đổi                           | CSAT 100% → 75%         |

Kết quả: **ĐẠT**. Ảnh: [scenario-s6-customer-cs.png](evidence/session-008/scenario-s6-customer-cs.png), [scenario-s6-support-cs.png](evidence/session-008/scenario-s6-support-cs.png).

## Tổng hợp KPI trước và sau

Báo cáo không lọc kỳ. Giá trị tỷ lệ ghi theo 0–1.

| KPI  | Trước  | Sau    | Mẫu sau | KPI  | Trước | Sau   | Mẫu sau |
| ---- | ------ | ------ | ------- | ---- | ----- | ----- | ------- |
| RES1 | 0,20   | 0,40   | 5       | TIM1 | 0,667 | 0,667 | 3       |
| RES2 | 1      | 1      | 3       | TIM2 | 0,816 | 1,177 | 4       |
| RES3 | 1      | 1      | 3       | TIM3 | 4     | 4     | 1       |
| REL1 | 0,50   | 0,333  | 3       | TA1  | 1     | 0,667 | 3       |
| REL2 | 0,50   | 0,667  | 3       | TA2  | 1     | 1     | 3       |
| REL3 | 30.000 | 90.000 | 2       | TA3  | 4,2   | 4,2   | 1       |
| SEC1 | 1      | 1      | 1       | CS1  | 1     | 0,75  | 4       |
| SEC2 | 0      | 1      | 2       | CS2  | 4     | 4     | 2       |
| SEC3 | 5      | 5      | 1       | CS3  | 4     | 4     | 1       |

Ảnh báo cáo sau kịch bản: [scenario-kpi-after.png](evidence/session-008/scenario-kpi-after.png).

## Thông báo nội bộ

Số thông báo của Admin, Manager, Support và Logistics trước và sau sáu kịch bản đều bằng **0**. Mọi thông báo hiện được gửi tới khách hàng của đơn. Đây là khoảng trống chính của yêu cầu "Thông báo và trao đổi" (ISS-02).
