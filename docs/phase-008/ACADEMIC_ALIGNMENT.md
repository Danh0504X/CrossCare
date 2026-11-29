# Đối chiếu học thuật · Phase 08

Tài liệu này liệt kê những nội dung trong CrossCare cần đối chiếu với khóa luận trước buổi bảo vệ. CrossCare **không** tạo hoặc sửa câu chữ của bảng hỏi chính thức. Các cột "Theo khóa luận" để trống cho người dùng điền khi có tài liệu chính thức.

## Cập nhật Phase 08-B (SESSION-009)

Người dùng chọn phương án gắn nhãn khi chưa có bảng hỏi chính thức (Decision 01). Đã thực hiện:

| Nội dung                     | Kết quả                                                                                                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nhãn dữ liệu minh họa        | Form khảo sát chất lượng (Customer), bảng biến quan sát (Business) và Báo cáo KPI hiển thị "Bảng hỏi minh họa (DEMO-2026-11)" kèm câu "không phải bảng hỏi chính thức của khóa luận; kết quả không dùng làm dữ liệu nghiên cứu". |
| Phiên bản bảng hỏi           | Registry `backend/src/modules/cs/questionnaire.ts` quản lý phiên bản, nhãn, cờ `official`, thang đo và danh sách biến có mã ổn định. Mỗi phản hồi chất lượng lưu `questionnaireVersion`.                                         |
| Lưu câu trả lời theo mã biến | `answers` lưu dạng `{ "SEC2": 4, … }`. Dữ liệu cũ dạng mảng được migration chuyển theo thứ tự đã dùng khi thu thập (RES1…TA5); 18 KPI trước và sau migration trùng khớp.                                                         |
| Tách mã KPI và mã biến       | Biến quan sát giữ mã RES1…TA5. KPI vận hành đổi thành KPI_RES01…KPI_CS03. API từ chối mã biến khi cấu hình ngưỡng KPI.                                                                                                           |
| KPI không phụ thuộc vị trí   | KPI_SEC03, KPI_TIM03, KPI_TA03 khai báo biến nguồn theo định nghĩa duyệt (SEC1–SEC4, TIM2, TA1–TA4; KPI-02) và đọc theo mã. Thiếu biến nguồn trong bảng hỏi đang dùng thì báo "Chưa đủ dữ liệu", không lấy câu khác.                                                |

Không có câu chữ bảng hỏi nào được viết mới hoặc sửa trong phiên này.

### Quy trình khi có bảng hỏi chính thức

1. Người dùng cung cấp câu chữ, mã biến, thang đo và nhân tố như trong khóa luận.
2. Thêm một phiên bản mới vào registry với `official: true`; không sửa phiên bản `DEMO-2026-11` để giữ ý nghĩa của phản hồi đã lưu.
3. Đổi `activeQuestionnaireId`. Thống kê biến và KPI chỉ đọc phản hồi của phiên bản đang dùng.
4. Cập nhật `variables` của KPI_SEC03, KPI_TIM03, KPI_TA03 theo mã biến chính thức và kiểm thử hồi quy KPI.
5. Nếu thang đo khác 1–5, cập nhật `scale` của phiên bản và ngưỡng của các KPI dạng điểm.

### Rà soát công thức 18 KPI

Đã đối chiếu mô tả công thức trong `catalog.ts` với truy vấn tại `kpi.module.ts` cho cả 18 KPI. Không phát hiện sai lệch giữa mô tả và cách tính. Thay đổi hành vi duy nhất: KPI_CS03 và ba KPI dựa trên khảo sát chỉ tính phản hồi chất lượng thuộc phiên bản bảng hỏi đang dùng, để không trộn các phiên bản. Các điểm cần đối chiếu học thuật vẫn ghi ở mục 4.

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
| Đánh giá dịch vụ → bảng biến quan sát     | "Bảng hỏi minh họa (DEMO-2026-11)" kèm ghi chú            | Đạt sau Phase 08-B           |
| Ngưỡng KPI                                | "Đề xuất" hoặc giá trị đã lưu                             | Cần ghi nguồn hoặc nhãn demo |

## 2. Bảng hỏi và 25 biến quan sát

Câu chữ hiện tại nằm ở [questionnaire.ts](../../backend/src/modules/cs/questionnaire.ts) với chú thích "Demo wording" và được ghi nhận tại KI-007. Cấu trúc: năm nhóm RES, REL, SEC, TIM, TA, mỗi nhóm năm câu, thang 1–5. Câu hài lòng tổng thể là trường riêng.

| Hạng mục cần đối chiếu             | Hiện trạng trong CrossCare                                                 | Theo khóa luận | Ảnh hưởng nếu khác                                              |
| ---------------------------------- | -------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------- |
| Tên và ký hiệu năm nhân tố độc lập | RES, REL, SEC, TIM, TA                                                     |                | Đổi nhãn nhóm và mã module                                      |
| Số biến quan sát mỗi nhân tố       | 5 × 5 = 25                                                                 |                | Đổi cấu trúc mảng câu trả lời, cần phiên bản bảng hỏi mới       |
| Câu chữ từng biến                  | Câu demo                                                                   |                | Thay câu chữ; giữ phản hồi cũ theo phiên bản (KI-007)           |
| Ký hiệu biến (ví dụ RES1)          | RES1…TA5; KPI đã đổi sang KPI_… (ISS-08 đã xử lý)                          |                | Đổi tiền tố để không nhầm với KPI                               |
| Thang đo                           | Likert 1–5                                                                 |                | Đổi kiểm tra dữ liệu và công thức trung bình                    |
| Biến phụ thuộc sự hài lòng         | Một câu "Mức hài lòng tổng thể"                                            |                | Nếu khóa luận đo bằng nhiều biến quan sát, cần bổ sung nhóm câu |
| Các câu dùng cho KPI               | KPI_SEC03 đọc SEC1–SEC4; KPI_TIM03 đọc TIM2; KPI_TA03 đọc TA1–TA4, theo mã biến |                | Cập nhật ánh xạ trong `catalog.ts` và mô tả công thức        |

Khuyến nghị trước bảo vệ. Người dùng đã chọn phương án 2 cho đến khi có bảng hỏi chính thức; phương án 1 thực hiện theo quy trình ở đầu tài liệu:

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

| KPI       | Định nghĩa hiện tại (rút gọn)                     | Ngưỡng mặc định | Cần đối chiếu                                       |
| --------- | ------------------------------------------------- | --------------- | --------------------------------------------------- |
| KPI_RES01 | Đơn được báo chủ động sau khi phát hiện nguy cơ trễ / đơn phát hiện nguy cơ trễ (KPI-02) | ≥ 80%           | Sự kiện nào khác cần cập nhật chủ động              |
| KPI_RES02 | Sự cố đủ điều kiện có phương án / sự cố đủ điều kiện (KPI-02) | ≥ 80%           | Danh sách loại sự cố đủ điều kiện                   |
| KPI_RES03 | Lượt liên hệ của khách / hồ sơ đã xử lý (KPI-02)  | ≤ 2 lượt        | Định nghĩa "lượt liên hệ" đã đề xuất               |
| KPI_REL01 | Giao đúng lần đầu / đơn có kết quả nhận hàng xác định (KPI-02) | ≥ 95%           | Nguồn ngưỡng                                        |
| KPI_REL02 | Sai sót đã xác minh / đơn có kết quả xác định (KPI-02) | ≤ 5%            | Nguồn ngưỡng                                        |
| KPI_REL03 | Chi phí khắc phục trung bình mỗi sự cố đã xử lý (KPI-02) | ≤ 100.000 đ     | Nguồn ngưỡng                                        |
| KPI_SEC01 | Lượt rà soát đúng phạm vi / tổng lượt rà soát     | 100%            | Cách diễn đạt khi dữ liệu là rà soát thủ công       |
| KPI_SEC02 | Số báo cáo đã xác minh                            | 0 vụ            |                                                     |
| KPI_SEC03 | Trung bình SEC1–SEC4 (theo mã)                    | ≥ 4             | Mã SEC1–SEC4 trong bảng hỏi chính thức              |
| KPI_TIM01 | Giao đúng ngày cam kết ban đầu (KPI-02)           | ≥ 90%           | Nguồn ngưỡng                                        |
| KPI_TIM02 | Độ lệch chuẩn tổng thể theo tuyến, báo tuyến lớn nhất (KPI-02) | ≤ 2 ngày        | Danh mục tuyến chính thức                           |
| KPI_TIM03 | Điểm biến quan sát TIM2 (theo mã)                 | ≥ 4             | Mã TIM2 trong bảng hỏi chính thức                   |
| KPI_TA01  | Ảnh đạt 640 × 480 / bản nội dung đã tải           | ≥ 90%           | Có tính bản bị từ chối hay không; chuẩn kích thước  |
| KPI_TA02  | Bản địa hóa đạt / bản có kết quả                  | ≥ 90%           |                                                     |
| KPI_TA03  | Trung bình TA1–TA4 (theo mã)                      | ≥ 4             | Phụ thuộc bảng hỏi                                  |
| KPI_CS01  | Điểm hài lòng trung bình sau hỗ trợ, 1–5 (KPI-02); CSAT giữ ở trang CS | ≥ 4             | Thang điểm trong khóa luận                          |
| KPI_CS02  | CES: trung bình điểm dễ xử lý 1–5, 5 là dễ nhất   | ≥ 4             | Thang và chiều của CES                              |
| KPI_CS03  | Tạm dùng điểm hài lòng tổng thể; duyệt là Mean CS1–CS4 | ≥ 4             | Bảng hỏi chính thức có CS1–CS4 (ACAD-01)            |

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
