# CROSSCARE – PHASE 08-C IMPLEMENTATION APPROVAL

Tôi phê duyệt kế hoạch IMPLEMENTATION_PLAN_08C.md với các yêu cầu bổ sung sau.

## 1. Phạm vi và định hướng

Giữ nguyên React, NestJS, MongoDB/Mongoose, Modular Monolith, hai Portal, năm Role, sáu module nghiệp vụ, 12 cặp chức năng và 18 KPI.

CrossCare tiếp tục là Functional Prototype phục vụ khóa luận ngành Kinh doanh quốc tế.

Ưu tiên tính ổn định, tính nhất quán nghiệp vụ và khả năng trình diễn. Không over-engineering, không bổ sung AI, không thay đổi Technology Stack.

## 2. Tiếp tục từ SESSION-018

TIM → CS đã được VERIFIED.

Không triển khai lại luồng này nếu không có lỗi được phát hiện. Chỉ kiểm thử hồi quy khi thay đổi các thành phần liên quan.

Tiếp tục theo thứ tự:

1. TIM → RES.
2. REL → RES.
3. RES → REL.
4. RES → CS.
5. CS → Service Improvement.
6. Hoàn thiện NOTI-02.
7. Hoàn thiện RES-02.
8. Hoàn thiện ADMIN-01.

Thông báo nội bộ cần được triển khai đồng thời với từng workflow, thay vì chờ hoàn thành toàn bộ LINK-07 mới thực hiện.

## 3. Yêu cầu liên thông nghiệp vụ

Mỗi workflow phải xác định rõ:

- Trigger: Điều kiện kích hoạt.
- Input: Dữ liệu đầu vào.
- Business Rules: Quy tắc nghiệp vụ.
- Action: Hành động tự động.
- Recipient: Người nhận thông báo.
- Output: Dữ liệu và trạng thái đầu ra.
- Idempotency: Điều kiện chống tạo trùng.
- Failure Handling: Cách xử lý khi thao tác thất bại.
- Acceptance Criteria: Điều kiện nghiệm thu.

Không tự động phê duyệt thay người có thẩm quyền.

Đối với TIM → RES, cần kiểm tra nguy cơ giao trễ khi ETA, ngày cần nhận hoặc trạng thái đơn thay đổi. Đồng thời bổ sung cơ chế kiểm tra định kỳ đơn đang vận chuyển để phát hiện trường hợp thời gian đã vượt ngưỡng nhưng không phát sinh thao tác mới.

Sử dụng Scheduler đơn giản nếu cần. Không triển khai Message Queue hoặc Event Bus phức tạp.

Kiểm tra cấu hình MongoDB thực tế trước khi sử dụng transaction nhiều document.

Không âm thầm bỏ transaction khi môi trường không hỗ trợ.

## 4. Bổ sung KPI-02 – KPI Definition Alignment

Ma trận truy vết hiện tại cho thấy một số KPI đã VERIFIED về mặt tính toán nhưng chưa hoàn toàn nhất quán với đặc tả ban đầu.

Tạo Backlog Item:

- ID: KPI-02.
- Priority: P0.
- Status: OPEN.
- Dependency: LINK-07 và ACAD-01 đối với KPI dựa trên bảng hỏi.
- Deadline: Trước khi nghiệm thu Phase 08-D.

Rà soát các định nghĩa:

| KPI | Định nghĩa yêu cầu |
|---|---|
| KPI_RES01 | Số đơn được cập nhật chủ động / số đơn cần cập nhật chủ động |
| KPI_RES02 | Số sự cố đủ điều kiện được cung cấp phương án / tổng sự cố đủ điều kiện |
| KPI_RES03 | Số lượt khách phải liên hệ / số hồ sơ đã xử lý |
| KPI_REL01 | Tỷ lệ đơn được giao đúng ngay từ lần đầu |
| KPI_REL02 | Tỷ lệ đơn có sai sót đã được xác minh |
| KPI_REL03 | Chi phí khắc phục trung bình trên sự cố đã xử lý |
| KPI_SEC03 | Mean SEC1–SEC4 |
| KPI_TIM01 | Tỷ lệ giao đúng ngày cam kết ban đầu |
| KPI_TIM02 | Độ lệch chuẩn thời gian giao theo tuyến |
| KPI_TIM03 | Mean TIM2 |
| KPI_TA03 | Mean TA1–TA4 |
| KPI_CS01 | Điểm hài lòng trung bình sau hỗ trợ |
| KPI_CS03 | Mean CS1–CS4 |

Các KPI còn lại tiếp tục đối chiếu với đặc tả gốc.

Làm rõ tử số, mẫu số, đối tượng đủ điều kiện, thời gian đo lường, đơn vị và nguồn dữ liệu của từng KPI.

Không mặc định đơn chưa được xác minh là đơn giao đúng.

Không đánh đồng số tin nhắn với số lượt liên hệ nếu hai khái niệm chưa được định nghĩa tương đương.

Đối với KPI_TIM01:

- Bổ sung trường lưu ngày giao cam kết ban đầu.
- Giữ ngày cam kết ban đầu khi cập nhật ETA.
- Không sử dụng ETA điều chỉnh để thay thế cam kết gốc.
- Không tự suy đoán dữ liệu lịch sử còn thiếu.
- Hiển thị N/A nếu không đủ dữ liệu để tính.

Các KPI phụ thuộc bảng hỏi phải được đối chiếu với bảng hỏi chính thức trước khi xác nhận hoàn thành học thuật.

Không tự suy đoán câu hỏi hoặc mã biến.

CSAT và CES là chỉ tiêu quản trị bổ sung, cần phân biệt với thang đo CS của nghiên cứu.

Không thay đổi công thức đang hoạt động một cách tùy tiện. Trước khi chỉnh sửa, lập bảng đối chiếu công thức hiện tại, công thức yêu cầu và ảnh hưởng đến dữ liệu demo.

Ưu tiên bổ sung trường dữ liệu cần thiết ngay trong Phase 08-C để tránh phải sửa lại schema sau khi xây dựng Dashboard.

## 5. Admin và CRUD

Phân biệt rõ ADMIN và MANAGER theo đặc tả đã duyệt.

ADMIN quản lý tài khoản, phân quyền, dữ liệu nền và cấu hình hệ thống.

MANAGER quản trị chất lượng dịch vụ, phê duyệt, KPI và nhiệm vụ cải thiện.

Không xây dựng Permission Engine động.

CRUD chỉ cần đáp ứng các thao tác quản trị cần thiết cho nguyên mẫu.

Không cho phép cập nhật trực tiếp trạng thái đơn hàng, kết quả xác minh hoặc phê duyệt thông qua CRUD dữ liệu nền.

Ưu tiên lưu trữ hoặc vô hiệu hóa bản ghi có lịch sử nghiệp vụ thay vì xóa cứng.

## 6. Cập nhật Requirements Traceability

Ma trận hiện có nhiều bằng chứng lịch sử từ thời điểm sử dụng SQLite.

Cần phân biệt:

- Bằng chứng lịch sử trước khi chuyển MongoDB.
- Bằng chứng kiểm thử hiện hành.
- Yêu cầu đã VERIFIED trên MongoDB.
- Yêu cầu cần kiểm thử lại.
- Yêu cầu chưa hoàn thành.

Không sử dụng kết quả kiểm thử SQLite để mặc định chức năng tương ứng trên MongoDB đã VERIFIED.

Cập nhật bảng tổng hợp trạng thái sau mỗi phiên.

Phân biệt:

- Technical Verification.
- Business Requirement Verification.
- Academic Alignment.

Một KPI có thể đã VERIFIED về mặt kỹ thuật nhưng chưa VERIFIED về định nghĩa nghiệp vụ hoặc học thuật.

Lưu bản đặc tả yêu cầu chính thức vào docs/requirements/ khi được người dùng cung cấp, để các phiên tiếp theo không phải suy luận phạm vi từ nhiều tài liệu khác nhau.

## 7. Giới hạn phạm vi phiên hiện tại

Ưu tiên tiếp tục LINK-07 và NOTI-02.

Chưa thực hiện:

- Thiết kế lại Dashboard.
- Reset Demo từ UI.
- Triển khai hosting.
- Thay đổi toàn bộ bảng hỏi.
- Refactor diện rộng.
- Tích hợp AI.
- Phát triển thêm module nghiệp vụ.

Không yêu cầu hoàn thành toàn bộ Phase 08-C trong một phiên.

## 8. Testing & Stability

Sau mỗi workflow, kiểm tra:

- Trường hợp hợp lệ.
- Trường hợp sai điều kiện nghiệp vụ.
- Trường hợp sai quyền.
- Gửi yêu cầu lặp.
- Cập nhật đồng thời nếu có liên quan.
- Dữ liệu sau khi Backend restart.
- Tác động đến KPI.
- Tác động đến các chức năng đã hoàn thành.

Không tuyên bố VERIFIED khi chỉ mới đọc hoặc viết mã nguồn.

Chạy build, typecheck, lint, Jest và release test phù hợp với phạm vi thay đổi.

Sử dụng đúng môi trường build để tránh lỗi chuyển đổi đường dẫn đã ghi nhận tại KI-011.

## 9. Project Memory & Git

Tiếp tục cập nhật:

- PROJECT_STATE.md.
- BACKLOG.md.
- KNOWN_ISSUES.md.
- DECISIONS.md.
- CHANGELOG.md.
- HANDOFF.md.
- REQUIREMENTS_TRACEABILITY.md.
- Session Log.
- COMMIT_DRAFT.md.

Ghi rõ những thay đổi đã thực hiện, kết quả kiểm thử, công việc còn thiếu và blocker.

Không ghi đè dữ liệu hoặc thay đổi có sẵn của người dùng.

Không tự stage, commit hoặc push trong phiên này. Chuẩn bị nội dung commit đầy đủ để người dùng kiểm tra và tự thực hiện.

## 10. Current Task

Tiếp tục phát triển từ trạng thái SESSION-018.

Bắt đầu với TIM → RES và thông báo nội bộ tương ứng.

Hoàn thiện một workflow từ đầu đến cuối, kiểm thử và cập nhật Project Memory trước khi tiếp tục workflow khác.

Bổ sung KPI-02 vào Backlog ngay trong phiên này.

Không thay đổi phạm vi đã được duyệt.