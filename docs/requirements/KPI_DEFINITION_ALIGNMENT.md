# Đối chiếu định nghĩa KPI CrossCare

KPI-02 · P0 · OPEN. Mốc hoàn thành trước nghiệm thu Phase 08-D. Bảng ghi công thức hiện hành theo mã nguồn và yêu cầu trong [phê duyệt Phase 08-C](PHASE_08C_APPROVAL.md). Kiểm thử công thức hiện tại xác nhận hành vi kỹ thuật. Định nghĩa nghiệp vụ và ánh xạ nghiên cứu có tiêu chí nghiệm thu riêng.

SESSION-022 lưu `reviewedAt` và `reviewedById` từ kết luận rõ ràng của RES. Báo cáo REL02 dùng kết luận theo đơn, và chi phí REL03 chỉ lấy từ ticket liên kết. Việc chuyển kỳ đo sang mốc xác minh hoặc đổi tổng chi phí sang chi phí trung bình vẫn thuộc KPI-02.

SESSION-021 bổ sung `OrderReceipt.reviewStatus` và `ticketId`. REL01 vẫn cần xác nhận nguồn lịch sử lần giao đầu và quy tắc kiểm chứng. REL02 cần actor và mốc xác minh từ RES → REL để chốt kỳ đo. REL03 cần đơn vị sự cố, mốc hoàn tất và chi phí từ phương án đã chấp nhận của ticket liên kết. Báo cáo `PENDING`, `DISMISSED` và sai/thiếu cũ chưa có trạng thái xác minh ở ngoài số sai sót và chi phí. Phương án của ticket khác trên cùng đơn không được tính vào cùng báo cáo. Công thức tổng chi phí hiện hành giữ nguyên trong phiên này.

| KPI | Hiện hành và nguồn | Định nghĩa được duyệt | Ảnh hưởng đến dữ liệu demo |
| --- | --- | --- | --- |
| RES01 | Đơn có thông báo chủ động / mọi đơn tạo trong kỳ, từ Orders và Notifications | Đơn được cập nhật chủ động / đơn cần cập nhật chủ động, tỷ lệ | Cần lưu điều kiện đủ chuẩn gồm sự kiện cần báo và thời điểm. TIM → RES hiện ghi một thông báo chủ động khi phát hiện sự cố, mẫu số công thức cũ giữ nguyên. |
| RES02 | Ticket có phương án đã duyệt/đã được khách quyết định / mọi ticket tạo trong kỳ | Sự cố đủ điều kiện được cung cấp phương án / sự cố đủ điều kiện, tỷ lệ | Cần chốt điều kiện và định danh sự cố. Ticket chưa đủ điều kiện ra khỏi mẫu số. |
| RES03 | Số tin nhắn do khách gửi chia cho số ticket tạo trong kỳ | Số lượt khách phải liên hệ / hồ sơ đã xử lý, lượt/hồ sơ | Cần định nghĩa lượt liên hệ và mốc xử lý. Tin nhắn cũ chưa đủ để suy ra lượt liên hệ. |
| REL01 | Biên nhận `CORRECT` / tổng biên nhận trong kỳ | Tỷ lệ giao đúng ngay từ lần đầu | Cần lịch sử lần giao và điều kiện xác minh. Đơn chưa xác minh chưa đủ mẫu. |
| REL02 | Biên nhận khác `CORRECT` / tổng biên nhận trong kỳ | Tỷ lệ đơn có sai sót đã được xác minh | Cần kết quả và thời điểm xác minh duy nhất theo đơn, kể cả khi nhiều ticket. |
| REL03 | Tổng chi phí phương án đã chấp nhận của ticket hoàn tất có biên nhận sai/thiếu | Chi phí khắc phục trung bình trên sự cố đã xử lý, VND/sự cố | Cần nhóm theo sự cố và loại bỏ tính trùng. Cỡ mẫu chuyển sang số sự cố. |
| SEC03 | Mean SEC2 trong bảng hỏi minh họa, theo thời điểm phản hồi | Mean SEC1–SEC4 | Chờ xác nhận mã và ánh xạ bảng hỏi chính thức. Giữ nguyên phản hồi đã lưu. |
| TIM01 | Giao lúc ≤ ETA hiện tại / đơn có mốc giao và ETA, theo kỳ giao | Tỷ lệ giao đúng ngày cam kết ban đầu | Thêm trường cam kết gốc khi nguồn nghiệp vụ xác định ngày cam kết, giữ nguyên khi sửa ETA. Lịch sử thiếu cam kết giữ null và không vào mẫu. Hiển thị N/A nếu thiếu mẫu. |
| TIM02 | Độ lệch chuẩn số ngày từ tạo đến giao trên toàn bộ mẫu trong kỳ giao | Độ lệch chuẩn thời gian giao theo tuyến, ngày | Cần định danh tuyến, quy tắc nhóm và ngưỡng mẫu mỗi tuyến. Không suy tuyến từ phương thức giao. |
| TIM03 | Mean TIM4 trong bảng hỏi minh họa | Mean TIM2 | Xác nhận ánh xạ và phiên bản trước khi đổi. |
| TA03 | Mean TA1–TA5 trong bảng hỏi minh họa | Mean TA1–TA4 | Xác nhận ánh xạ theo bảng hỏi chính thức trước khi đổi mẫu. |
| CS01 | Tỷ lệ điểm hài lòng từ 4/5 trở lên trên khảo sát sau mua và sau hỗ trợ | Điểm hài lòng trung bình sau hỗ trợ, điểm/5 | Cần lọc chỉ phản hồi SUPPORT. Giữ CSAT là chỉ tiêu quản trị riêng. |
| CS03 | Mean điểm hài lòng tổng thể của khảo sát QUALITY | Mean CS1–CS4 | Chờ mã biến chính thức. Điểm tổng thể hiện có chưa thay thế được bốn biến nghiên cứu. |

Năm KPI còn lại cần đối chiếu với đặc tả gốc khi được cung cấp. Hiện SEC01 dùng tỷ lệ lượt rà soát đúng phạm vi, SEC02 đếm vụ đã xác minh trong nhóm sự cố đã xử lý, TA01 dùng tỷ lệ ảnh đạt độ phân giải, TA02 dùng tỷ lệ bản địa hóa đạt trong mẫu đã được đánh giá và CS02 dùng CES từ khảo sát hỗ trợ. CSAT/CES là chỉ tiêu quản trị bổ sung, còn thang CS phục vụ nghiên cứu.

Trước khi đổi công thức, chốt kỳ và mốc đo nghiệp vụ cho từng KPI. API hiện lọc ngày theo giờ Việt Nam. Ưu tiên trường cam kết giao ban đầu và dữ liệu sự cố/đủ điều kiện trong Phase 08-C. Chuẩn bị fixture có dữ liệu mới và dữ liệu lịch sử thiếu thông tin. [Công thức hiện hành](../../backend/src/shared/kpi/kpi.module.ts) · [Danh mục KPI](../../backend/src/shared/kpi/catalog.ts)
