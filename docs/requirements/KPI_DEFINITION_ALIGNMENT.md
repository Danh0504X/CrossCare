# Đối chiếu định nghĩa KPI CrossCare

KPI-02 · P0 · PARTIAL (SESSION-030). Hạn: trước nghiệm thu Phase 08-D. Định nghĩa yêu cầu lấy từ §4 của [phê duyệt Phase 08-C](PHASE_08C_APPROVAL.md). Quy tắc đo chi tiết do agent chốt theo ủy quyền của người dùng (ADR-035) và **cần người dùng duyệt** trước khi coi là VERIFIED về nghiệp vụ. Mã nguồn: [công thức](../../backend/src/shared/kpi/kpi.module.ts) · [danh mục](../../backend/src/shared/kpi/catalog.ts).

## Nguyên tắc chung

- Kỳ đo lọc theo ngày giờ Việt Nam (UTC+7), bao gồm hai đầu. Mỗi KPI dùng mốc thời gian của chính sự kiện được đo, ghi ở cột "Kỳ đo".
- Không suy đoán dữ liệu lịch sử. Bản ghi tạo trước KPI-02 thiếu trường đo (cam kết ban đầu, tuyến, thời điểm phát hiện, thời điểm kết luận) nằm ngoài mẫu, không được gán giá trị.
- Mẫu bằng 0 hoặc dưới cỡ mẫu tối thiểu thì hiển thị N/A ("Chưa đủ dữ liệu"). Mẫu số bằng 0 khác với giá trị bằng 0.
- Không coi đơn chưa xác minh là đơn giao đúng. Không đồng nhất tin nhắn với lượt liên hệ.
- Ngưỡng tùy chỉnh lưu theo đơn vị cũ của KPI sẽ không được áp dụng; báo cáo dùng ngưỡng đề xuất cho đến khi Admin lưu ngưỡng mới.

## Dữ liệu bổ sung trong Phase 08-C

| Trường | Ghi khi | Dùng cho |
| --- | --- | --- |
| `order.committedDeliveryAt` | ETA đầu tiên của đơn: tạo đơn ở Dữ liệu nền, lần đầu đối tác nhập ETA, hoặc duyệt đổi phương thức khi đơn chưa có ETA. Không đổi khi sửa ETA. Đơn đã có ETA trước KPI-02 giữ null. | KPI_TIM01 |
| `order.route` | Admin nhập tuyến (ví dụ `CN-HCM`) khi tạo đơn; sửa được khi đơn chưa có lịch sử. | KPI_TIM02 |
| `order.delayAlertRaisedAt` | TIM → RES phát hiện nguy cơ giao trễ mới. | KPI_RES01 |
| `supportTicket.incident` | `DELAY` (từ cảnh báo giao trễ), `VERIFICATION` (từ cảnh báo kiểm chứng trước vận chuyển), `RECEIPT` (từ phản ánh sai/thiếu, kể cả khi dùng lại ticket đang mở). | KPI_RES02 |
| `orderReceipt.reviewedAt` | Kết luận RES → REL (SESSION-022). | KPI_REL01, KPI_REL02 |

## Đặc tả 18 KPI

| KPI | Định nghĩa duyệt | Tử số | Mẫu số / đối tượng | Kỳ đo | Đơn vị | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| RES01 | Đơn được cập nhật chủ động / đơn cần cập nhật chủ động | Đơn mà khách nhận thông báo chủ động tại hoặc sau thời điểm phát hiện | Đơn phát hiện nguy cơ giao trễ (có `delayAlertRaisedAt`) | Thời điểm phát hiện | % | Đã căn chỉnh, chờ duyệt. Sự kiện "cần cập nhật" hiện là nguy cơ giao trễ. |
| RES02 | Sự cố đủ điều kiện được cung cấp phương án / sự cố đủ điều kiện | Sự cố có phương án đã duyệt, được chọn hoặc bị khách từ chối | Ticket có `incident` DELAY/VERIFICATION, hoặc RECEIPT với phản ánh đã xác minh; ticket cũ được nhận diện qua liên kết đã lưu | Ngày tạo ticket | % | Đã căn chỉnh, chờ duyệt |
| RES03 | Lượt khách phải liên hệ / hồ sơ đã xử lý | Lượt liên hệ: chuỗi tin liên tiếp của khách khi chưa có phản hồi nhân viên tính là một lượt | Ticket `RESOLVED` | Thời điểm hoàn tất | lượt/hồ sơ | Đã căn chỉnh, chờ duyệt |
| REL01 | Tỷ lệ đơn giao đúng ngay từ lần đầu | Khách xác nhận nhận đúng, hoặc phản ánh sai/thiếu được kết luận không xác nhận (`DISMISSED`) | Đơn có kết quả nhận hàng xác định; `PENDING` và phản ánh cũ thiếu `reviewedAt` nằm ngoài mẫu | Lúc khách xác nhận đúng hoặc lúc kết luận | % | Đã căn chỉnh, chờ duyệt |
| REL02 | Tỷ lệ đơn có sai sót đã xác minh | Phản ánh sai/thiếu `VERIFIED` | Như REL01 (REL01 + REL02 = 100%) | Như REL01 | % | Đã căn chỉnh, chờ duyệt |
| REL03 | Chi phí khắc phục trung bình trên sự cố đã xử lý | Tổng chi phí phương án `ACCEPTED` của ticket liên kết | Sự cố: phản ánh sai/thiếu `VERIFIED` có ticket liên kết `RESOLVED` (một sự cố mỗi đơn) | Thời điểm hoàn tất ticket | VND/sự cố | Đã căn chỉnh, chờ duyệt |
| SEC01 | Theo đặc tả gốc (chưa cung cấp) | Lượt rà soát đúng phạm vi | Lượt rà soát | Ngày ghi rà soát | % | Giữ nguyên, chờ đặc tả gốc |
| SEC02 | Theo đặc tả gốc | Báo cáo `VERIFIED` | Báo cáo đã kết luận | Ngày cập nhật | vụ | Giữ nguyên, chờ đặc tả gốc |
| SEC03 | Mean SEC1–SEC4 | Trung bình điểm SEC1–SEC4 | Phản hồi QUALITY có đủ bốn biến | Ngày phản hồi | điểm/5 | Đổi biến nguồn; học thuật chờ ACAD-01 |
| TIM01 | Tỷ lệ giao đúng ngày cam kết ban đầu | Đơn giao trong hoặc trước ngày cam kết (so theo ngày giờ Việt Nam) | Đơn đã giao có `committedDeliveryAt` | Ngày giao | % | Đã căn chỉnh theo §4, chờ duyệt |
| TIM02 | Độ lệch chuẩn thời gian giao theo tuyến | Độ lệch chuẩn tổng thể số ngày tạo → giao của từng tuyến (≥ 2 đơn); giá trị báo cáo là tuyến lớn nhất, kèm chi tiết từng tuyến | Đơn đã giao có `route` | Ngày giao | ngày | Đã căn chỉnh, chờ duyệt cách tổng hợp |
| TIM03 | Mean TIM2 | Điểm TIM2 | Phản hồi QUALITY | Ngày phản hồi | điểm/5 | Đổi biến nguồn; học thuật chờ ACAD-01 |
| TA01 | Theo đặc tả gốc | Ảnh đạt 640 × 480 px | Bản nội dung đã lưu | Ngày tạo | % | Giữ nguyên, chờ đặc tả gốc |
| TA02 | Theo đặc tả gốc | Bản địa hóa đạt | Bản có kết quả bản địa hóa | Ngày tạo | % | Giữ nguyên, chờ đặc tả gốc |
| TA03 | Mean TA1–TA4 | Trung bình TA1–TA4 | Phản hồi QUALITY có đủ bốn biến | Ngày phản hồi | điểm/5 | Đổi biến nguồn; học thuật chờ ACAD-01 |
| CS01 | Điểm hài lòng trung bình sau hỗ trợ | Trung bình điểm hài lòng | Khảo sát SUPPORT | Ngày phản hồi | điểm/5 | Đã căn chỉnh. CSAT vẫn hiển thị riêng ở trang Đánh giá dịch vụ. |
| CS02 | Theo đặc tả gốc | Trung bình điểm dễ xử lý (CES) | Khảo sát SUPPORT có điểm | Ngày phản hồi | điểm/5 | Giữ nguyên, chờ đặc tả gốc |
| CS03 | Mean CS1–CS4 | Tạm dùng điểm hài lòng tổng thể | Khảo sát QUALITY | Ngày phản hồi | điểm/5 | Chưa căn chỉnh: bảng hỏi minh họa không có CS1–CS4 (ACAD-01) |

## Ảnh hưởng đến dữ liệu demo

- Fixture `seed/demo.ts` của database mới có cam kết, tuyến, thời điểm phát hiện, thời điểm kết luận và loại sự cố, nên đủ 18 KPI có giá trị (release Edge kiểm tra).
- Database demo đã tạo trước SESSION-030 không được ghi lùi dữ liệu. RES01, TIM01, TIM02 hiển thị N/A cho đến khi có dữ liệu mới hoặc Reset Demo (DEMO-03). REL01/REL02 bỏ các phản ánh cũ thiếu thời điểm kết luận.
- Các giá trị thay đổi so với công thức cũ: REL03 chuyển từ tổng sang trung bình; CS01 chuyển từ tỷ lệ (%) sang điểm; RES01–RES03 đổi quần thể đo.

## Cần người dùng quyết định

1. Duyệt quy tắc đo ở bảng trên, đặc biệt: sự kiện "cần cập nhật chủ động" (RES01), danh sách sự cố đủ điều kiện (RES02), định nghĩa lượt liên hệ (RES03), xếp `DISMISSED` vào giao đúng (REL01) và cách tổng hợp nhiều tuyến (TIM02).
2. Cung cấp đặc tả gốc cho SEC01, SEC02, TA01, TA02, CS02 và bảng hỏi chính thức (ACAD-01) cho SEC03, TIM03, TA03, CS03.
