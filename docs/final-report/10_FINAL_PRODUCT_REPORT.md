# CrossCare
## Báo cáo sản phẩm và nghiệm thu nguyên mẫu

**CBEC Service Quality Enhancement System**  
01/12/2026 · Phiên kiểm toán 040 · Checkpoint 570e6e8

### Mục lục
1. Tổng quan dự án
2. Tổng quan hệ thống
3. Chức năng
4. Quy trình vận hành
5. Kết quả kiểm chứng
6. Giá trị quản trị
7. Giới hạn và định hướng
8. Trình diễn
9. Kết luận
10. Phụ lục

## Chương 1. Tổng quan dự án

Khi một đơn xuyên biên giới có dấu hiệu giao muộn, vấn đề quản trị là phát hiện sớm, giao đúng người xử lý, theo dõi liên hệ và thu phản hồi sau khi vấn đề được giải quyết. CrossCare hiện thực hóa những bước điều phối đó trong nguyên mẫu phục vụ khóa luận về chất lượng dịch vụ và sự hài lòng tại Việt Nam. Đơn, giao dịch và sự kiện bên ngoài được mô phỏng. Việc lưu hồ sơ, xử lý theo vai trò và tính chỉ tiêu hoạt động trên dữ liệu của nguyên mẫu.

## Chương 2. Tổng quan hệ thống

| Người dùng | Cổng | Công việc |
| --- | --- | --- |
| Quản trị | Doanh nghiệp | Quản lý tài khoản, dữ liệu nền, cấu hình và giám sát |
| Quản lý | Doanh nghiệp | Phân công, xác minh và phê duyệt nghiệp vụ |
| Nhân viên CSKH | Doanh nghiệp | Điều phối hồ sơ, chuẩn bị phương án, thu bằng chứng và xử lý góp ý được giao |
| Đối tác logistics | Doanh nghiệp | Cập nhật ETA, mốc và xét đổi giao nhận trên đơn được phân công |
| Khách | Khách hàng | Theo dõi đơn, chọn phương án, gửi bằng chứng, quản lý đồng ý và đánh giá |

Hai cổng dùng một dịch vụ điều phối và một kho dữ liệu chung. Khi khách gửi phản ánh, dịch vụ lưu cùng mã đơn và chuyển cho nhân viên có quyền. Khi Quản lý duyệt phương án, cổng khách hiện lựa chọn. Dịch vụ kiểm tra quyền và dữ liệu được gán ở mỗi bước.

```mermaid
flowchart LR
  B["Cổng doanh nghiệp"] <--> S["CrossCare điều phối và kiểm tra quyền"]
  C["Cổng khách hàng"] <--> S
  S <--> D["Kho đơn, hỗ trợ và phản hồi"]
```

![Hình 1. Tổng quan Quản lý ở cổng doanh nghiệp](evidence/screenshots/desktop-manager-overview.png)

## Chương 3. Chức năng

Sáu module là RES (đáp ứng), REL (tin cậy), SEC (an toàn và riêng tư), TIM (kịp thời), TA (thông tin hữu hình) và CS (hài lòng). Mỗi module có hai nhóm giải pháp: RES hỗ trợ chủ động và phục hồi; REL kiểm chứng và chất lượng nhà bán; SEC đồng ý và xử lý sự cố; TIM hành trình và điều phối; TA nội dung và phiên bản; CS khảo sát và cải thiện. Bảng dưới đây kiểm kê các hành vi cùng vai trò và đầu ra. A là Admin, Q là Quản lý, S là CSKH, L là Logistics, K là Khách. Một vai trò trong bảng có thể chỉ xem; quy tắc ghi ở phụ lục.

| Nhóm | Chức năng | Vai trò | Kết quả | Trạng thái |
| --- | --- | --- | --- | --- |
| CORE | Đăng nhập, kiểm tra phiên | Tất cả | Phiên xác thực và cổng theo vai trò | VERIFIED |
| CORE | Đăng xuất | Tất cả | Quay về đăng nhập | VERIFIED |
| CORE | Tổng quan và điều hướng hai cổng | Tất cả | Thẻ công việc, lối tắt | VERIFIED |
| CORE | Danh sách đơn theo phạm vi | Tất cả | Danh sách giới hạn theo quyền | VERIFIED |
| CORE | Trung tâm thông báo, lọc và phân trang | Tất cả | Danh sách và liên kết hồ sơ | VERIFIED |
| CORE | Đánh dấu một hoặc tất cả đã đọc | Tất cả | Trạng thái và số chưa đọc | VERIFIED |
| CORE | Thử lại khi tải lỗi | Tất cả | Thông báo và dữ liệu đã tải nếu có | VERIFIED |
| RES | Cảnh báo giao trễ | A,Q,S | Cảnh báo và thông báo theo phạm vi | VERIFIED |
| RES | Chuyển cảnh báo thành hồ sơ | Q,S | Một hồ sơ liên kết | VERIFIED |
| RES | Mở và xem hồ sơ hỗ trợ | A,Q,S,K | Hồ sơ trong phạm vi | VERIFIED |
| RES | Gửi lời nhắn chủ động theo đơn | Q,S | Thông báo gửi khách | IMPLEMENTED |
| RES | Phân công nhân viên | Q | Người phụ trách | VERIFIED |
| RES | Trao đổi và ảnh bằng chứng | A,Q,S,K | Hội thoại, ảnh và thông báo riêng | VERIFIED |
| RES | Đề xuất và so sánh phục hồi | Q,S | Đề xuất chờ duyệt | VERIFIED |
| RES | Duyệt hoặc từ chối phương án | Q | Trạng thái và thông báo | VERIFIED |
| RES | Khách lựa chọn phương án | K | Lựa chọn trên hồ sơ | VERIFIED |
| RES | Hoàn tất hồ sơ và mời khảo sát | Q,S | Hoàn tất; lời mời CS nếu mở | VERIFIED |
| RES | Xác minh phản ánh nhận sai/thiếu | Q,S | Kết quả REL và thông báo | VERIFIED |
| REL | Xem và kiểm chứng đóng gói | A,Q,S,K | Kết quả và lịch sử | VERIFIED |
| REL | Yêu cầu điều chỉnh đơn | K | Yêu cầu chờ | VERIFIED |
| REL | Xem xét điều chỉnh | Q,S | Lịch sử, cần kiểm chứng lại | VERIFIED |
| REL | Mở hỗ trợ từ sai lệch | Q,S | Hồ sơ RES liên kết | VERIFIED |
| REL | Xác nhận nhận đúng hoặc báo sai/thiếu | K | Kết quả hoặc hồ sơ cần xác minh | VERIFIED |
| REL | Chất lượng nhà bán | A,Q | Thống kê nhà bán | VERIFIED |
| SEC | Đọc và công bố chính sách | A,Q,K | Chính sách công bố | VERIFIED |
| SEC | Đổi lựa chọn đồng ý | K | Lịch sử đồng ý | VERIFIED |
| SEC | Báo sự cố và xem kết quả | A,Q,K | Báo cáo riêng tư và phản hồi | VERIFIED |
| SEC | Xác minh và cập nhật sự cố | Q | Kết luận và thông báo | VERIFIED |
| TIM | Xem hành trình và cam kết | A,Q,S,L,K | ETA, cam kết đầu và lịch sử | VERIFIED |
| TIM | Khai ngày cần nhận | K | Nhu cầu gắn đơn | VERIFIED |
| TIM | Cập nhật ETA và mốc giao | Q,L | Mốc, cảnh báo hoặc lời mời | VERIFIED |
| TIM | Rà soát nguy cơ định kỳ | Hệ thống | Cảnh báo chống lặp | VERIFIED |
| TIM | So sánh và yêu cầu đổi giao nhận | K | Yêu cầu đổi phương thức | VERIFIED |
| TIM | Xem xét thay đổi giao nhận | Q,L | Cập nhật và thông báo | VERIFIED |
| TA | Xem danh mục và ảnh theo quyền | A,Q,K | Nội dung hiển thị theo quyền | VERIFIED |
| TA | Tải ảnh, lưu nháp và kiểm tra kỹ thuật | Q | Bản nháp hoặc lỗi | VERIFIED |
| TA | Kiểm duyệt, bản địa hóa và công bố | Q | Bản công bố | VERIFIED |
| TA | Quản lý phiên bản hiển thị | A | Phiên bản hoạt động | VERIFIED |
| TA | Góp ý nội dung và hình ảnh | K | Góp ý gắn phiên bản | VERIFIED |
| CS | Mở hoặc đóng khảo sát | A | Thiết lập áp dụng | VERIFIED |
| CS | Mời khảo sát theo ngữ cảnh | Hệ thống | Lời mời đúng khách | VERIFIED |
| CS | Khảo sát mua hàng và sau hỗ trợ | K | Kết quả và lịch sử | VERIFIED |
| CS | Tổng hợp điểm và mẫu | A,Q | Điểm, mẫu, CSAT/CES | VERIFIED |
| CS | Gửi và xem góp ý | A,Q,S,K | Góp ý theo phạm vi | VERIFIED |
| CS | Đưa vấn đề vào diện xem xét | Hệ thống | Góp ý và thông báo | VERIFIED |
| CS | Phân loại, tạo và hoàn thành nhiệm vụ | Q,S | Nhiệm vụ có lịch sử | VERIFIED |
| ADMIN | Tra cứu, tạo, chỉnh, vô hiệu tài khoản | A | Tài khoản và hiệu lực quyền | VERIFIED |
| ADMIN | Xóa tài khoản chưa có nghiệp vụ qua backend | A | Xóa hoặc báo có liên kết | VERIFIED |
| ADMIN | Nút xóa tài khoản trên giao diện | A | Chưa có | NOT_IMPLEMENTED |
| ADMIN | Quản lý nhà bán và sản phẩm | A | Danh mục và trạng thái | VERIFIED |
| ADMIN | Danh sách khách và nhân sự | A | Danh sách tham chiếu | VERIFIED |
| ADMIN | Tạo và chỉnh dữ liệu nền đơn hàng | A | Đơn, mốc và thông báo nếu áp dụng | VERIFIED |
| ADMIN | Cấu hình phương thức giao nhận | A | Lựa chọn áp dụng cho TIM | VERIFIED |
| KPI | Báo cáo 18 chỉ tiêu và lọc kỳ | A,Q | Giá trị, mẫu và cảnh báo | VERIFIED |
| KPI | Đổi ngưỡng | A | Trạng thái so chuẩn mới | VERIFIED |
| SEC | Ghi và xem lượt rà soát truy cập | A,Q | Lượt rà soát và nguồn KPI_SEC01 | VERIFIED |
| OPS | Seed nền và dữ liệu showcase | Vận hành | Năm tài khoản và dữ liệu mô phỏng | VERIFIED |
| OPS | Tạo snapshot và khôi phục demo | Vận hành | Bản sao MongoDB | IMPLEMENTED |
| OPS | Reset Demo qua Admin | A | Tên bản mới; kích hoạt riêng | IMPLEMENTED |
| OPS | Health và kiểm tra kết nối | Vận hành | Trạng thái dịch vụ và MongoDB | VERIFIED |
| OPS | Đăng nhập và nghiệp vụ hosted | Tất cả | Chưa có bằng chứng phiên này | BLOCKED |
| ACAD | Bảng hỏi minh họa và ánh xạ chính thức | K,Q | Điểm demo, thiếu đối chiếu chính thức | PARTIAL |
| KPI | Căn chỉnh KPI với đặc tả gốc | A,Q | Chờ tiếp tục sau demo | DEFERRED |
| OOS | Thanh toán, vận chuyển thật và tích hợp sàn | Ngoài phạm vi | Demo chỉ mô phỏng | OUT_OF_SCOPE |
| OOS | AI và đăng ký công khai | Ngoài phạm vi | Ngoài phạm vi | OUT_OF_SCOPE |
| KPI | Tải CSV theo bộ lọc | A,Q | Tệp chỉ tiêu đang lọc | IMPLEMENTED |

## Chương 4. Quy trình vận hành

### 1. Nguy cơ giao trễ

TIM → RES → CS. Logistics có đơn được phân công và ETA; khách có ngày cần nhận nếu muốn minh họa ngưỡng. Sửa ETA hoặc chờ lượt rà soát; hệ thống tạo cảnh báo và gửi thông báo theo phạm vi; Manager/CSKH chuyển thành một hồ sơ; đề xuất phương án, Manager duyệt; khách chọn; nhân viên hoàn tất; hệ thống mời khảo sát nếu mở.

Nếu ETA hợp lệ không tạo nguy cơ. Cảnh báo trùng dùng lại hồ sơ; phương án chưa duyệt không xuất hiện để chọn. Chi phí và hoàn tiền minh họa. Biết sớm rủi ro và theo dõi phục hồi đến đánh giá.

```mermaid
flowchart LR
  N0["Cập nhật ETA"]
  N1["Phát hiện nguy cơ và thông báo"]
  N2["Mở hồ sơ hỗ trợ"]
  N3["Đề xuất và duyệt"]
  N4["Khách chọn"]
  N5["Hoàn tất và mời khảo sát"]
  N0 --> N1 --> N2 --> N3 --> N4 --> N5
```

### 2. Sai lệch trước khi giao

REL → RES → TIM. Manager/CSKH có đơn chờ gửi và biết dữ liệu đóng gói thực tế. Đối chiếu SKU, biến thể, số lượng và nhận hàng; lưu sai lệch; hệ thống chặn bàn giao; nhân viên có thể mở hồ sơ từ cảnh báo, duyệt yêu cầu điều chỉnh nếu khách gửi; kiểm chứng lại; Logistics ghi nhận bàn giao.

Điều chỉnh không tự bỏ chặn. Cần lưu kiểm chứng đạt trước khi vận chuyển. Giảm lỗi trước khi chúng đến tay khách.

```mermaid
flowchart LR
  N0["Kiểm chứng đóng gói"]
  N1["Ghi sai lệch và chặn bàn giao"]
  N2["Điều chỉnh và kiểm chứng lại"]
  N3["Ghi mốc bàn giao"]
  N0 --> N1 --> N2 --> N3
```

### 3. Nhận sai hoặc thiếu hàng

REL → RES → REL. Khách có đơn đã giao trong phạm vi cá nhân. Khách báo sai/thiếu; hệ thống tạo hoặc liên kết hồ sơ phù hợp; gửi ảnh trong hội thoại; nhân viên ghi kết luận; đề xuất phương án nếu cần, Manager duyệt; khách chọn; nhân viên hoàn tất; REL dùng kết luận và dữ liệu phục hồi đủ điều kiện.

Chờ xác minh chưa là lỗi đã xác nhận. Hồ sơ khác sự cố duy trì riêng; tệp sai định dạng bị từ chối. Gắn bằng chứng và chi phí xử lý với chính xác sự cố.

```mermaid
flowchart LR
  N0["Báo sai hoặc thiếu"]
  N1["Liên kết hồ sơ và thêm bằng chứng"]
  N2["Ghi kết luận"]
  N3["Duyệt và chọn phương án"]
  N4["Hoàn tất và cập nhật chất lượng"]
  N0 --> N1 --> N2 --> N3 --> N4
```

### 4. Đổi phương thức giao nhận

TIM. Khách có đơn còn cho phép đổi và có phương thức khả dụng. Khách nhập ngày cần nhận, so sánh thời gian và chi phí, gửi yêu cầu; Logistics được phân công hoặc Manager xem xét; chấp nhận cập nhật giao nhận và thông báo; từ chối giữ phương thức hiện tại.

Khi đơn đã qua trạng thái cho phép, yêu cầu có thể bị chặn. Cấu hình phương thức do Admin quản lý. Cân bằng nhu cầu nhận hàng và chi phí.

```mermaid
flowchart LR
  N0["Khai ngày cần nhận"]
  N1["So sánh phương thức"]
  N2["Gửi yêu cầu"]
  N3["Xem xét"]
  N4["Thông báo kết quả"]
  N0 --> N1 --> N2 --> N3 --> N4
```

### 5. Quyền riêng tư và sự cố

SEC. Khách đăng nhập; Admin đã công bố chính sách theo mục đích khi cần minh họa đồng ý. Khách đọc chính sách và đổi lựa chọn theo phiên bản, hoặc gửi sự cố; Manager nhận thông báo, cập nhật xác minh và phản hồi; khách theo dõi hồ sơ của mình.

Khách khác không được xem báo cáo riêng. Không dùng kết quả để kết luận về an ninh mạng hạ tầng. Giải thích mục đích sử dụng dữ liệu và tạo đường xử lý sự cố.

```mermaid
flowchart LR
  N0["Xem chính sách"]
  N1["Lưu lựa chọn hoặc báo sự cố"]
  N2["Quản lý xác minh"]
  N3["Khách xem kết quả"]
  N0 --> N1 --> N2 --> N3
```

### 6. Kiểm duyệt nội dung

TA. Manager có sản phẩm và ảnh phù hợp; chuẩn bị nội dung tiếng Việt. Lưu bản nháp và ảnh; hệ thống kiểm tra tệp và kích thước; Manager đánh giá nội dung/bản địa hóa, duyệt để công bố; Admin quản lý phiên bản hiển thị riêng; khách xem nội dung đã công bố và gửi góp ý.

Ảnh lỗi không qua kiểm tra; nháp không hiện cho khách; kiểm duyệt nội dung cần con người. Kiểm soát chất lượng hình ảnh và mô tả dành cho người mua.

```mermaid
flowchart LR
  N0["Tải ảnh và lưu nháp"]
  N1["Kiểm tra kỹ thuật"]
  N2["Duyệt nội dung và bản địa hóa"]
  N3["Công bố"]
  N4["Khách xem và góp ý"]
  N0 --> N1 --> N2 --> N3 --> N4
```

### 7. Khảo sát và cải thiện

TIM/RES → CS. Khảo sát được mở; có đơn giao thành công hoặc hồ sơ đủ điều kiện hoàn tất. Hệ thống gửi lời mời; khách chọn đúng đơn/hồ sơ và gửi; hệ thống lưu điểm, đưa điểm thấp hoặc góp ý ưu tiên vào danh sách xem xét; nhân viên phân loại, tạo nhiệm vụ và cập nhật kết quả; Manager xem tổng hợp.

Gửi lặp không tạo thêm phản hồi hợp lệ cho cùng ngữ cảnh. Bảng hỏi chất lượng 25 mục là minh họa. Khép vòng phản hồi thành công việc có người theo dõi.

```mermaid
flowchart LR
  N0["Giao hàng hoặc xử lý xong"]
  N1["Mời đánh giá"]
  N2["Khách gửi khảo sát"]
  N3["Chuyển diện xem xét"]
  N4["Phân loại và theo dõi nhiệm vụ"]
  N0 --> N1 --> N2 --> N3 --> N4
```

### 8. Quản trị hệ thống

Quản trị → các module. Có Admin đang hoạt động và fixture dành riêng để thay đổi. Admin mở Tài khoản để tạo/chỉnh/vô hiệu hóa; có thể chỉnh vai trò trong điều kiện cho phép; Dữ liệu nền quản lý danh mục và đơn; đăng nhập lại tài khoản thử để kiểm tra hiệu lực; Admin giám sát nghiệp vụ.

Giữ liên kết nghiệp vụ; xóa tài khoản chỉ có ở backend và bị chặn khi đã có dữ liệu liên quan. Reset tạo database mới cần snapshot và bước đổi kết nối. Tách quyền cấu hình khỏi xử lý hằng ngày.

```mermaid
flowchart LR
  N0["Admin đăng nhập"]
  N1["Quản lý tài khoản"]
  N2["Cấu hình dữ liệu nền"]
  N3["Kiểm tra quyền và theo dõi"]
  N0 --> N1 --> N2 --> N3
```

![Hình 2. Quản lý xem cảnh báo trước khi tạo hồ sơ](evidence/screenshots/manager-delay-before.png)

![Hình 3. Sau khi tạo hồ sơ từ cảnh báo](evidence/screenshots/manager-delay-after.png)

## Chương 5. Kết quả kiểm chứng

Kiểm tra trên bản production cùng origin chạy local bằng Edge, Node 24 và MongoDB replica set riêng. Build, typecheck, lint và Prettier code đạt. Jest 2/2 suite, 28/28 test đạt, 0 thất bại, 0 bỏ qua. Release Edge đạt. Lượt ghi ảnh trạng thái cuối cũng xác nhận Admin đăng xuất. UI Capture chụp 92 ảnh desktop/mobile, bổ sung 7 ảnh trạng thái. Các hồ sơ lưu qua lần restart đã được kiểm tra. API tạo một số điều kiện trước khi browser tiếp tục.

- Quy trình 01 kiểm tra đoạn cảnh báo đến hồ sơ. Quy trình 03 kiểm tra báo cáo, ảnh và xác minh qua Edge, sau đó dùng API cho các bước phục hồi trên cùng hồ sơ. Lượt trình diễn chính dùng tình huống cảnh báo phát sinh hồ sơ.
- Quy trình 02, 04, 05, 06, 07: kiểm chứng local kết hợp backend và giao diện tại các điểm nêu trong phụ lục. Không có kết quả cho mọi nhánh trên mọi kích thước màn hình.
- Quy trình 08: quyền, tạo và vô hiệu tài khoản, dữ liệu nền, lưu qua restart đạt. Reset hiển thị điều kiện thiếu snapshot, chưa chạy khôi phục trong phiên.
- Hosted: người dùng báo frontend Vercel đã deploy. Cần URL để xác minh độc lập frontend, backend và DB. Kiểm thử online BLOCKED.

## Chương 6. Giá trị quản trị

| Thành phần | Vấn đề quản trị | Hiện thực hóa | Bằng chứng | Giá trị và giới hạn |
| --- | --- | --- | --- | --- |
| Responsiveness | Phản ứng chậm | Cảnh báo, hỗ trợ, phục hồi | V03, V05 | Thấy vấn đề sớm và có điểm theo dõi; chi phí minh họa |
| Reliability | Đóng gói sai, khó xác minh | Kiểm chứng và phản ánh nhận hàng | V04, V05 | Phân biệt sai lệch và xác nhận; dữ liệu đơn mô phỏng |
| Security | Khó hiểu mục đích sử dụng dữ liệu | Đồng ý theo phiên bản, báo sự cố | V07 | Có dấu vết lựa chọn và xử lý; phạm vi nghiệp vụ quyền riêng tư |
| Timeliness | ETA và nhu cầu không khớp | Ghi hành trình và đổi cách giao | V03, V06 | So sánh nhu cầu và chi phí; mốc mô phỏng |
| Tangibles | Hình ảnh, mô tả thiếu chuẩn | Kiểm tra ảnh và duyệt tiếng Việt | V08 | Có kiểm soát trước công bố; duyệt bằng người |
| Customer Satisfaction | Phản hồi khó chuyển thành hành động | Lời mời, khảo sát và nhiệm vụ | V09 | Theo dõi cải thiện; chưa có bằng chứng tác động thực nghiệm |

Các KPI đọc hồ sơ và khảo sát trong kỳ. Người xem cần nhìn cỡ mẫu cùng con số. Ví dụ, tỷ lệ giao đúng cam kết chỉ dùng đơn đã giao có mốc cam kết ban đầu; tỷ lệ sai sót dùng phản ánh đã xác minh. Bảng hỏi 25 mục minh họa và biến quan sát phục vụ thiết kế nguyên mẫu. Cần chương hàm ý quản trị và bảng hỏi gốc để xác nhận tương thích học thuật toàn diện. Đánh giá tác động thực tế cần thử nghiệm và đo dữ liệu thật.

## Chương 7. Giới hạn và định hướng

Giới hạn trước bảo vệ gồm xác minh hosting nếu trình diễn online, diễn tập kịch bản ghi trên đúng fixture và nói rõ bảng hỏi/KPI demo. Reset tạo bản độc lập nếu có snapshot và người vận hành chọn bản dùng. Giao diện tài khoản có vô hiệu hóa; xóa tài khoản chỉ có xử lý backend có kiểm tra liên kết. Tích hợp sàn, giao dịch tiền thật, dữ liệu định vị tự động, AI và đăng ký công khai nằm ngoài mục tiêu nguyên mẫu. Nếu áp dụng tại doanh nghiệp, cần thiết kế kết nối nguồn giao dịch, quản lý quyền, đối soát, khả năng vận hành và đánh giá tác động.

## Chương 8. Trình diễn

Chuẩn bị một fixture local có đơn **CC-1001** đang vận chuyển với ETA quá hạn và cảnh báo chưa có hồ sơ. Mở hai ngữ cảnh riêng cho Quản lý và Khách. Chọn vai trò từ danh sách demo ngay trên trang đăng nhập.

1. Quản lý mở thông báo và chọn **Xem cảnh báo hỗ trợ**.
2. Kiểm tra mã CC-1001 rồi bấm **Tạo hồ sơ từ cảnh báo**.
3. Chỉ thông báo **Đã tạo hồ sơ hỗ trợ**. Giải thích giờ đây CSKH có nơi theo dõi vấn đề, Quản lý có điểm quyết định, khách có thể đưa thêm thông tin.
4. Tùy thời lượng, minh họa độc lập lời mời **Đánh giá đơn hàng** hoặc mở ảnh của phản ánh nhận sai. Khi lỗi mạng, dùng Hình 2 và 3 để chỉ ra diễn tiến trên lần kiểm chứng.

Trong 3 phút chỉ cần vấn đề, bước 1–3 và giới hạn. Trong 5–7 phút thêm hai cổng và khảo sát. Trong 10–15 phút thêm nhận sai, phân quyền, KPI và giải thích bằng chứng.

## Chương 9. Kết luận

**READY WITH LIMITATIONS.** CrossCare đáp ứng mục tiêu nguyên mẫu vận hành và có thể dùng trình diễn local. Có bằng chứng cho hai cổng, năm vai trò, các quy trình nghiệp vụ chính và tính bền vững dữ liệu. Khả năng hoạt động online, điều kiện khôi phục và hiệu quả trong vận hành thực tế cần đánh giá riêng.

## Phụ lục

### A. Truy vết và kiểm thử
| Nhu cầu | Nghiệp vụ | Căn cứ kiểm chứng |
| --- | --- | --- |
| LINK-07 | TIM → RES, REL → RES/REL, TIM/RES → CS | V03–V05, V09 |
| RES-02 / NOTI-02 | Ảnh và thông báo đúng phạm vi | V05, V07, V09 |
| ADMIN-01 | Quyền tài khoản, dữ liệu nền, phân vai | V02, V10, V15 |
| KPI-01/02, ACAD-01 | 18 chỉ tiêu theo mẫu và giới hạn thang đo | V12 |
| DEMO-01/03, DEP-02 | Snapshot và triển khai | V13–V14, giới hạn chưa kiểm chứng |

V01 và V02 kiểm tra phiên và phạm vi đơn. V03–V10 kiểm tra tám luồng. V11 kiểm tra lỗi tải và gửi. V12 kiểm tra KPI. V13–V14 ghi điều kiện vận hành. V15 kiểm tra thoát phiên. V16 và các ảnh chứng minh màn hình hiển thị.

### B. Phân quyền trọng yếu
Admin cấu hình và giám sát. Quản lý duyệt phương án phục hồi, xác minh sự cố và xử lý nội dung. CSKH trao đổi, đề xuất và ghi kết luận trong phạm vi được giao. Logistics duyệt giao nhận thuộc đơn phụ trách. Khách chỉ gửi yêu cầu, xác nhận, ảnh và đánh giá cho dữ liệu cá nhân. Hệ thống kiểm quyền trên dịch vụ ngoài lớp giao diện.

### C. Thuật ngữ và công thức
ETA là ngày giao dự kiến. Hồ sơ hỗ trợ ghi trao đổi, bằng chứng và phương án. Fixture là bộ dữ liệu mẫu độc lập. KPI là chỉ tiêu quản trị; cỡ mẫu là số bản ghi có thể tính. CES phản ánh độ dễ xử lý, điểm 5 là dễ nhất.

| Chỉ tiêu | Phép đo hiện hành |
| --- | --- |
| KPI_RES01 | Đơn nguy cơ đã thông báo chủ động / đơn phát hiện nguy cơ trong kỳ. |
| KPI_RES02 | Sự cố đủ điều kiện có phương án đã duyệt, được chọn hoặc bị từ chối / sự cố đủ điều kiện mở trong kỳ. |
| KPI_RES03 | Lượt liên hệ khách / hồ sơ hoàn tất; chuỗi tin khách trước khi nhân viên trả lời tính một lượt. |
| KPI_REL01 | Kết quả giao đúng lần đầu / kết quả thực nhận xác định; phản ánh chưa xác minh đứng ngoài mẫu. |
| KPI_REL02 | Kết quả sai/thiếu đã xác minh / kết quả thực nhận xác định. |
| KPI_REL03 | Trung bình chi phí phương án được khách nhận trên sự cố sai/thiếu đã xác minh, có hồ sơ liên kết hoàn tất. |
| KPI_SEC01 | Lượt rà soát đúng phạm vi / lượt rà soát ghi nhận. |
| KPI_SEC02 | Số sự cố đã xác minh trong các báo cáo đã kết luận trong kỳ. |
| KPI_SEC03 | Trung bình biến SEC1–SEC4. |
| KPI_TIM01 | Đơn giao vào hoặc trước ngày cam kết ban đầu theo giờ Việt Nam / đơn đã giao có cam kết ban đầu. |
| KPI_TIM02 | Độ lệch chuẩn tổng thể số ngày từ tạo đến giao theo tuyến; báo tuyến lớn nhất, mỗi tuyến cần từ hai đơn. |
| KPI_TIM03 | Điểm trung bình biến TIM2. |
| KPI_TA01 | Ảnh đạt 640 × 480 / các bản nội dung lưu trong kỳ. |
| KPI_TA02 | Bản nội dung bản địa hóa đạt / bản có kết quả bản địa hóa. |
| KPI_TA03 | Trung bình biến TA1–TA4. |
| KPI_CS01 | Điểm hài lòng trung bình của khảo sát sau hỗ trợ; CSAT được hiển thị riêng trong trang dịch vụ. |
| KPI_CS02 | Điểm trung bình về độ dễ xử lý sau hỗ trợ, 5 là dễ nhất. |
| KPI_CS03 | Trung bình câu hài lòng tổng thể trong khảo sát chất lượng đang dùng; chưa có CS1–CS4. |

### D. Môi trường và bằng chứng
Bản đối chiếu: 570e6e8. Frontend React, dịch vụ NestJS, lưu trữ MongoDB replica set, kiểm thử bằng Edge và Jest. Ca kiểm thử chạy trên dữ liệu local riêng. Ảnh trước/sau cho cảnh báo trễ và xác minh sai hàng được lấy trong lượt Edge bổ sung.
