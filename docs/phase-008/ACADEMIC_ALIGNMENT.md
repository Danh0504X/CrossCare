# Đối chiếu học thuật · Phase 08

Tài liệu này liệt kê những nội dung trong CrossCare cần đối chiếu với khóa luận trước buổi bảo vệ. Phiên này **không** tạo hoặc sửa câu chữ của bảng hỏi, tên biến hay định nghĩa KPI. Các cột "Theo khóa luận" để trống cho người dùng điền khi có tài liệu chính thức.

## 1. Ba loại dữ liệu cần phân biệt

| Loại                 | Nguồn                                                                                                | Có trong CrossCare?                                 | Cách trình bày khi bảo vệ                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------- |
| Dữ liệu nghiên cứu   | Khảo sát người tiêu dùng của khóa luận, kết quả phân tích thống kê                                   | **Không**. Hệ thống không lưu hoặc nhập dữ liệu này | Trích từ chương kết quả của khóa luận, không trình bày trên CrossCare     |
| Dữ liệu demo         | `backend/prisma/seed.ts`, `backend/prisma/demo.ts`: 5 đơn, 1 khách, 1 nhà bán, ảnh mẫu, khảo sát mẫu | Có, toàn bộ là mô phỏng                             | Nói rõ "dữ liệu giả lập để minh họa quy trình"                            |
| Kết quả KPI vận hành | Tính trực tiếp từ dữ liệu demo và thao tác trong buổi trình diễn                                     | Có, trang Báo cáo KPI                               | Nói rõ "chỉ số minh họa khả năng đo lường, không phải kết quả nghiên cứu" |

Hiện trạng nhãn trên giao diện:

| Vị trí                                    | Nhãn hiện có                                              | Đánh giá                     |
| ----------------------------------------- | --------------------------------------------------------- | ---------------------------- |
| Tổng quan Business và Customer            | "Dữ liệu vận hành giả lập của CrossCare."                 | Đạt                          |
| Báo cáo KPI                               | "Dữ liệu vận hành giả lập · Kỳ báo cáo theo giờ Việt Nam" | Đạt                          |
| Phương án phục hồi, phương thức giao nhận | "giả lập"                                                 | Đạt                          |
| Đánh giá dịch vụ → "25 biến quan sát"     | Không có nhãn demo                                        | **Chưa đạt (ISS-01, P0)**    |
| Ngưỡng KPI                                | "Đề xuất" hoặc giá trị đã lưu                             | Cần ghi nguồn hoặc nhãn demo |

## 2. Bảng hỏi và 25 biến quan sát

Câu chữ hiện tại nằm ở [questionnaire.ts](../../backend/src/modules/cs/questionnaire.ts) với chú thích "Demo wording" và được ghi nhận tại KI-007. Cấu trúc: năm nhóm RES, REL, SEC, TIM, TA, mỗi nhóm năm câu, thang 1–5. Câu hài lòng tổng thể là trường riêng.

| Hạng mục cần đối chiếu             | Hiện trạng trong CrossCare                                                     | Theo khóa luận | Ảnh hưởng nếu khác                                              |
| ---------------------------------- | ------------------------------------------------------------------------------ | -------------- | --------------------------------------------------------------- |
| Tên và ký hiệu năm nhân tố độc lập | RES, REL, SEC, TIM, TA                                                         |                | Đổi nhãn nhóm và mã module                                      |
| Số biến quan sát mỗi nhân tố       | 5 × 5 = 25                                                                     |                | Đổi cấu trúc mảng câu trả lời, cần phiên bản bảng hỏi mới       |
| Câu chữ từng biến                  | Câu demo                                                                       |                | Thay câu chữ; giữ phản hồi cũ theo phiên bản (KI-007)           |
| Ký hiệu biến (ví dụ RES1)          | RES1…TA5, trùng mã KPI (ISS-08)                                                |                | Đổi tiền tố để không nhầm với KPI                               |
| Thang đo                           | Likert 1–5                                                                     |                | Đổi kiểm tra dữ liệu và công thức trung bình                    |
| Biến phụ thuộc sự hài lòng         | Một câu "Mức hài lòng tổng thể"                                                |                | Nếu khóa luận đo bằng nhiều biến quan sát, cần bổ sung nhóm câu |
| Các câu dùng cho KPI               | SEC3 dùng câu SEC thứ 2; TIM3 dùng câu TIM thứ 4; TA3 dùng trung bình 5 câu TA |                | Cập nhật ánh xạ trong `kpi.module.ts` và mô tả công thức        |

Khuyến nghị trước bảo vệ (chọn một, cần người dùng quyết định):

1. Người dùng cung cấp bảng hỏi chính thức. Phiên sau thay câu chữ theo phiên bản mới, đổi ký hiệu biến và ánh xạ KPI liên quan.
2. Chưa có bảng hỏi chính thức. Phiên sau chỉ thêm nhãn "Bảng hỏi minh họa, không phải công cụ thu thập của khóa luận" trên trang khảo sát và thống kê.

## 3. Tên chức năng và module

| Mã  | Tên trong ứng dụng  | Tên nhân tố theo khóa luận | Cặp chức năng trong ứng dụng                                  |
| --- | ------------------- | -------------------------- | ------------------------------------------------------------- |
| RES | Hỗ trợ khách hàng   |                            | RES01 Hỗ trợ chủ động và ticket; RES02 Phục hồi dịch vụ       |
| REL | Độ tin cậy đơn hàng |                            | REL01 Kiểm chứng đơn; REL02 Chất lượng nhà bán                |
| SEC | An toàn và riêng tư |                            | SEC01 Chính sách và đồng ý; SEC02 Xác minh sự cố              |
| TIM | Vận chuyển          |                            | TIM01 Hành trình, ETA, nguy cơ trễ; TIM02 Điều phối giao nhận |
| TA  | Thông tin sản phẩm  |                            | TA01 Kiểm duyệt và bản địa hóa; TA02 Trải nghiệm trực quan    |
| CS  | Đánh giá dịch vụ    |                            | CS01 Khảo sát; CS02 Góp ý và cải thiện                        |

Cần xác nhận: tên nhân tố trong mô hình nghiên cứu, cách diễn đạt "hàm ý quản trị" tương ứng với từng cặp chức năng, và việc CS là nhân tố hay biến phụ thuộc.

## 4. Mười tám KPI

Định nghĩa nằm ở [catalog.ts](../../backend/src/shared/kpi/catalog.ts). Ngưỡng mặc định là giá trị đề xuất cho demo, chưa có nguồn trích dẫn.

| KPI  | Định nghĩa hiện tại (rút gọn)                     | Ngưỡng mặc định | Cần đối chiếu                                       |
| ---- | ------------------------------------------------- | --------------- | --------------------------------------------------- |
| RES1 | Đơn có thông báo chủ động / đơn tạo trong kỳ      | ≥ 80%           | Mẫu số có nên chỉ gồm đơn có sự cố hoặc nguy cơ trễ |
| RES2 | Hồ sơ có phương án đã duyệt / hồ sơ tạo trong kỳ  | ≥ 80%           | Tên chỉ tiêu và nguồn                               |
| RES3 | Tin nhắn của khách / hồ sơ                        | ≤ 2 lượt        | Định nghĩa "lần liên hệ"                            |
| REL1 | Nhận đúng / phản hồi nhận hàng                    | ≥ 95%           | Nguồn ngưỡng                                        |
| REL2 | Sai hoặc thiếu / phản hồi nhận hàng               | ≤ 5%            | Nguồn ngưỡng                                        |
| REL3 | Tổng chi phí phương án đã chọn trên đơn sai/thiếu | ≤ 100.000 đ     | Tổng hay trung bình mỗi đơn                         |
| SEC1 | Lượt rà soát đúng phạm vi / tổng lượt rà soát     | 100%            | Cách diễn đạt khi dữ liệu là rà soát thủ công       |
| SEC2 | Số báo cáo đã xác minh                            | 0 vụ            |                                                     |
| SEC3 | Điểm câu SEC thứ hai                              | ≥ 4             | Câu nào trong bảng hỏi chính thức                   |
| TIM1 | Giao không muộn hơn ETA / đơn có ETA và ngày giao | ≥ 90%           | ETA cam kết ban đầu hay ETA hiện hành (KI-008)      |
| TIM2 | Độ lệch chuẩn tổng thể số ngày giao               | ≤ 2 ngày        | Tổng thể hay mẫu                                    |
| TIM3 | Điểm câu TIM thứ tư                               | ≥ 4             | Câu nào trong bảng hỏi chính thức                   |
| TA1  | Ảnh đạt 640 × 480 / bản nội dung đã tải           | ≥ 90%           | Có tính bản bị từ chối hay không; chuẩn kích thước  |
| TA2  | Bản địa hóa đạt / bản có kết quả                  | ≥ 90%           |                                                     |
| TA3  | Trung bình năm câu TA                             | ≥ 4             | Phụ thuộc bảng hỏi                                  |
| CS1  | CSAT: tỷ lệ điểm 4–5 sau mua và sau hỗ trợ        | ≥ 80%           | Định nghĩa CSAT trong khóa luận                     |
| CS2  | CES: trung bình điểm dễ xử lý 1–5, 5 là dễ nhất   | ≥ 4             | Thang và chiều của CES                              |
| CS3  | Điểm hài lòng tổng thể                            | ≥ 4             | Một câu hay trung bình nhiều biến                   |

## 5. Nội dung nghiệp vụ mô phỏng cần nói rõ khi bảo vệ

- Phí và thời gian giao: Tiêu chuẩn 5 ngày/30.000 đ, Nhanh 2 ngày/60.000 đ, Nhận tại điểm 3 ngày/10.000 đ (`tim.module.ts`).
- Chi phí phục hồi do nhân viên nhập; không có giao dịch tiền.
- Mã nhận hàng `REF-<mã đơn>` và SKU là dữ liệu giả lập.
- Ngưỡng 48 giờ cho "chậm cập nhật" và ngưỡng nhà bán (dưới 3 phản hồi là mẫu ít, từ 20% là rủi ro cao) là quy tắc demo.
- Rà soát quyền truy cập SEC1 là thao tác ghi tay của quản lý, không đo nhật ký truy cập thật.
- Loại phương án phục hồi chỉ gồm Đổi trả, Gửi bổ sung, Hoàn tiền (ISS-22). Cần xác nhận với các hàm ý quản trị cho tình huống giao trễ.

## 6. Việc cần người dùng cung cấp

1. Bảng hỏi chính thức (câu chữ, ký hiệu biến, thang đo, biến phụ thuộc).
2. Tên nhân tố và mô hình nghiên cứu như trong khóa luận.
3. Danh sách KPI và ngưỡng nếu khóa luận đã đề xuất, kèm nguồn.
4. Đặc tả yêu cầu gốc của hệ thống nếu có, để đối chiếu CRUD và vai trò Admin (ISS-05, ISS-09).
