# Kịch bản trình diễn CrossCare

Dành cho người trình bày trong buổi bảo vệ. Phần 1–4 làm trước buổi trình diễn, có thể nhờ người hỗ trợ kỹ thuật. Phần 5 là kịch bản nói và thao tác trên màn hình. Phần 6 xử lý khi gặp sự cố.

Toàn bộ lệnh chạy trong **Windows PowerShell** tại thư mục gốc `crossCare`. Không dùng Git Bash để build: Git Bash đổi `/api` thành đường dẫn ổ đĩa và giao diện sẽ báo "Không thể kết nối đến máy chủ".

## 1. Chuẩn bị trên máy trình diễn

Cài Node.js, npm, MongoDB và Edge theo [runbook vận hành](../operations/DEPLOYMENT.md). Từ thư mục gốc chạy:

```powershell
npm ci
npm run mongo:local
npm run demo:setup
$env:VITE_API_URL = '/api'
$env:VITE_DEMO_AUTOFILL = 'true'
npm run build
```

Tự điền ở đây dành cho database demo local mặc định. Giữ cấu hình JWT trong `backend/.env`.

## 2. Khởi động trước buổi trình diễn

```powershell
$env:NODE_ENV = 'production'
$env:SERVE_FRONTEND = 'true'
$env:FRONTEND_ORIGIN = 'http://127.0.0.1:3000'
npm run start -w backend
```

Kiểm tra health ở `/api/health`, đăng nhập Manager và xem 18 dòng KPI. Phiên đăng nhập hết hạn sau một giờ.

## 3. Tài khoản và cách bố trí màn hình

| Tài khoản                | Vai trò            | Dùng trong buổi                       |
| ------------------------ | ------------------ | ------------------------------------- |
| manager@crosscare.test   | Quản lý            | Tab 1, mọi thao tác phía doanh nghiệp |
| customer@crosscare.test  | Khách hàng         | Tab 2, mọi thao tác phía khách        |
| support@crosscare.test   | Nhân viên CSKH     | Tùy chọn, minh họa phân quyền         |
| logistics@crosscare.test | Đối tác vận chuyển | Tùy chọn, minh họa phân quyền         |
| admin@crosscare.test     | Quản trị viên      | Không cần cho kịch bản chính          |

Mỗi tab trình duyệt giữ phiên đăng nhập riêng, nên có thể mở Manager và Customer ở hai tab cạnh nhau. Dữ liệu tự làm mới sau mỗi thao tác và mỗi 15 giây; khi chuyển tab, đợi vài giây hoặc nhấn F5.

Nhân viên nội bộ hiện **không nhận thông báo** trong ứng dụng. Người trình bày tự chuyển sang tab Manager sau mỗi thao tác của khách.

## 4. Chuẩn bị dữ liệu giữa các lần diễn tập

Một số kịch bản chỉ chạy được một lần trên cùng trạng thái của đơn. Dùng MongoDB Database Tools để sao lưu trước khi diễn tập, phục hồi vào một database riêng, kiểm tra tên database và trỏ `MONGO_URL` tới bản phục hồi. Xem [vận hành MongoDB](../operations/DEPLOYMENT.md#sao-lưu-và-khôi-phục). Seed giữ các thao tác đã có. Reset trực tiếp từ ứng dụng thuộc Phase 08-E.

## 5. Kịch bản trình diễn (khoảng 15–20 phút)

Khi trình bày phần khảo sát, nói rõ: trang khảo sát và bảng biến quan sát đang dùng **bảng hỏi minh họa (DEMO-2026-11)**, không phải bảng hỏi của khóa luận. Mã như SEC2 là biến quan sát; mã KPI_SEC03 là chỉ tiêu vận hành.

Câu mở đầu gợi ý: "CrossCare là nguyên mẫu minh họa cách doanh nghiệp thương mại điện tử xuyên biên giới giám sát và cải thiện chất lượng dịch vụ. Toàn bộ đơn hàng, chi phí và vận chuyển là dữ liệu giả lập; các chỉ số trên màn hình minh họa khả năng đo lường, không phải kết quả khảo sát của khóa luận."

### 5.1 Giới thiệu hai portal (2 phút)

1. Tab 1 (Manager): chỉ vào thanh bên trái gồm Tổng quan, Đơn hàng, Báo cáo KPI và sáu module.
2. Tab 2 (Customer): giao diện gọn cho điện thoại, khách chỉ thấy đơn của mình.
3. Tùy chọn: đăng nhập Logistics để cho thấy tài khoản này chỉ có module Vận chuyển.

### 5.2 Giao trễ được phát hiện và xử lý (TIM → RES → CS)

| Bước | Tab      | Thao tác                                                                                                                  | Điều cần nói                                |
| ---- | -------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 1    | Customer | **Vận chuyển** → đơn `CC-1001` → chọn ngày cần nhận là hôm nay → **Lưu ngày cần nhận**                                    | Khách cho biết ngày cần nhận hàng           |
| 2    | Manager  | **Vận chuyển** → `CC-1001` hiện cảnh báo "Có nguy cơ trễ"                                                                 | Hệ thống so ETA với ngày cần nhận           |
| 3    | Manager  | **Hỗ trợ khách hàng** → phần Thông báo chủ động → chọn `CC-1001 · Nguy cơ trễ` → nhập nội dung → **Gửi thông báo**        | Doanh nghiệp báo trước, không đợi khách hỏi |
| 4    | Customer | Nút **Thông báo** góc trên → thấy thông báo mới                                                                           |                                             |
| 5    | Customer | **Hỗ trợ khách hàng** → Tạo yêu cầu cho `CC-1001` → **Tạo yêu cầu**                                                       | Khách gửi yêu cầu hỗ trợ                    |
| 6    | Manager  | Hồ sơ mới → **Gửi phản hồi** → Đề xuất phương án "Hoàn tiền", chi phí 30000 → **Đề xuất phương án** → **Duyệt phương án** | Phương án có chi phí và cần duyệt           |
| 7    | Customer | Hồ sơ → **Chọn phương án**                                                                                                | Khách được quyền lựa chọn                   |
| 8    | Manager  | **Hoàn tất xử lý giả lập**                                                                                                |                                             |
| 9    | Customer | **Đánh giá dịch vụ** → Sau hỗ trợ → chọn hồ sơ, điểm → **Gửi đánh giá sau hỗ trợ**                                        | Đo hài lòng và mức độ dễ xử lý              |
| 10   | Manager  | **Báo cáo KPI** → để trống ngày → xem KPI_RES01, KPI_RES02, KPI_CS01, KPI_CS02                                            | Chỉ số thay đổi ngay theo thao tác          |

### 5.3 Ngăn sai đơn trước khi giao (REL → TIM)

| Bước | Tab      | Thao tác                                                                                                    | Điều cần nói                        |
| ---- | -------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 1    | Manager  | **Độ tin cậy đơn hàng** → `CC-1003` → SKU thực tế nhập `BAG` → **Đối chiếu hàng thực tế** → "không khớp"    | Kho đóng gói nhầm sản phẩm          |
| 2    | Manager  | **Vận chuyển** → `CC-1003` → Trạng thái "Đang vận chuyển" → **Ghi mốc vận chuyển** → thông báo bị chặn      | Hệ thống không cho bàn giao đơn sai |
| 3    | Customer | **Độ tin cậy đơn hàng** → `CC-1003` → nhập Biến thể → **Yêu cầu điều chỉnh**                                | Khách sửa thông tin trước khi giao  |
| 4    | Manager  | **Duyệt điều chỉnh** → đối chiếu lại với SKU `BOTTLE`, đúng biến thể, số lượng 1, mã `REF-CC-1003` → "khớp" |                                     |
| 5    | Manager  | **Vận chuyển** → ghi "Đang vận chuyển" → thành công                                                         | Chỉ đơn đã kiểm chứng mới được giao |

### 5.4 Khách nhận sai hàng (REL → RES → chất lượng nhà bán)

| Bước | Tab      | Thao tác                                                                                                                       | Điều cần nói                                 |
| ---- | -------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| 1    | Customer | **Độ tin cậy đơn hàng** → `CC-1002` → Kết quả "Sai hàng", ghi chú → **Gửi kết quả nhận hàng**                                  |                                              |
| 2    | Customer | **Hỗ trợ khách hàng** → tạo yêu cầu cho `CC-1002`, đánh dấu có thông tin bằng chứng                                            | Bằng chứng hiện nhập bằng mô tả chữ          |
| 3    | Manager  | Ghi kết quả xác minh (đánh dấu bằng chứng) → đề xuất "Đổi trả" → duyệt; Customer chọn; Manager hoàn tất                        |                                              |
| 4    | Manager  | **Độ tin cậy đơn hàng** → Chất lượng nhà bán: Kumo Goods chuyển "Rủi ro cao"; **Báo cáo KPI**: KPI_REL01, KPI_REL02, KPI_REL03 | Phản ánh của khách cập nhật đánh giá nhà bán |

### 5.5 Quyền riêng tư và sự cố (SEC)

1. Customer → **An toàn và riêng tư** → đổi lựa chọn cho "Đo lường chất lượng"; mục "Vận hành dịch vụ" là bắt buộc.
2. Customer → báo cáo sự cố → **Gửi báo cáo**.
3. Manager → **An toàn và riêng tư** → sự cố mới → "Bắt đầu xác minh", nhập nội dung → **Lưu cập nhật** → chọn "Đã xác minh" → **Lưu cập nhật**.
4. Customer tải lại trang, thấy trạng thái và phản hồi.

### 5.6 Nội dung sản phẩm (TA)

Chuẩn bị sẵn một ảnh PNG hoặc JPEG tối thiểu 640 × 480 px, dưới 2 MB.

1. Manager → **Thông tin sản phẩm** → chọn sản phẩm, nhập tiêu đề, mô tả, thông số, chọn ảnh → **Tải ảnh và lưu bản nháp**.
2. Xem ảnh và kích thước → Kết quả "Công bố", đánh dấu bản địa hóa đạt → **Lưu kết quả duyệt**.
3. Customer → **Thông tin sản phẩm** → thấy nội dung mới → chọn điểm và vấn đề → **Gửi đánh giá hình ảnh**.
4. Manager thấy điểm trung bình và số báo cáo ảnh mờ, khó hiểu.

### 5.7 Góp ý và cải tiến (CS)

1. Customer → **Đánh giá dịch vụ** → Gửi góp ý, chọn đơn liên quan.
2. Manager → góp ý mới → chọn nhóm vấn đề, nhập phản hồi → **Lưu phân loại và phản hồi** → **Tạo nhiệm vụ cải thiện** → nhập kết quả → **Hoàn tất nhiệm vụ**.
3. Customer thấy nhóm, phản hồi, nhiệm vụ và kết quả.

Câu kết gợi ý: "Mỗi module thể hiện một hàm ý quản trị; báo cáo KPI cho thấy doanh nghiệp có thể theo dõi tác động của các cải tiến bằng dữ liệu vận hành."

## 6. Khi gặp sự cố

| Hiện tượng                                    | Cách xử lý                                                                                                     |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Trang báo "Không thể tải dữ liệu"             | Bấm **Thử lại** ở từng khối. Nếu vẫn lỗi, xem cửa sổ backend còn chạy không                                    |
| Cửa sổ backend bị đóng hoặc báo lỗi           | Chạy lại các lệnh ở phần 2. Tab đang mở giữ đăng nhập nếu chưa quá 1 giờ                                       |
| "Phiên đăng nhập đã hết hạn"                  | Bấm **Đăng nhập lại**                                                                                          |
| Đăng nhập báo "Không thể kết nối đến máy chủ" | Kiểm tra backend; nếu đã build trong Git Bash, build lại bằng PowerShell theo phần 1 rồi khởi động lại backend |
| Trang trắng sau khi build lại frontend        | Khởi động lại backend; backend đọc trang chính một lần khi khởi động                                           |
| Báo lỗi cổng 3000 đang dùng                   | Đặt `$env:PORT = '3001'` và `$env:FRONTEND_ORIGIN = 'http://127.0.0.1:3001'`, chạy lại, mở cổng mới            |
| Thao tác nhầm làm hỏng kịch bản               | Reset theo phần 4                                                                                              |
| Database báo lỗi hoặc mất dữ liệu | Khôi phục backup MongoDB vào một database riêng và kiểm tra health theo runbook vận hành. |

## 7. Lưu ý về thời gian

Dữ liệu demo đặt ngày tạo đơn 24–28/11/2026 và ETA của `CC-1001` là 30/11/2026. Sau ngày này, `CC-1001` tự hiện "Có nguy cơ trễ" mà không cần bước 5.2.1. Báo cáo KPI nên để trống ngày để bao gồm toàn bộ dữ liệu demo và thao tác trong buổi.

Dữ liệu mới dùng MongoDB và phiên bản bảng hỏi hiện hành. Giữ nguyên ý nghĩa phản hồi đã lưu.

## 8. Thuật ngữ

| Thuật ngữ                  | Giải thích                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| CBEC                       | Thương mại điện tử xuyên biên giới                                                           |
| ETA                        | Ngày giao dự kiến                                                                            |
| SKU                        | Mã sản phẩm dùng để đối chiếu hàng                                                           |
| KPI                        | Chỉ số đo lường chất lượng vận hành                                                          |
| CSAT                       | Tỷ lệ khách chấm hài lòng 4–5 điểm                                                           |
| CES                        | Điểm khách đánh giá mức độ dễ được hỗ trợ, 5 là dễ nhất                                      |
| Ticket / hồ sơ hỗ trợ      | Một yêu cầu hỗ trợ của khách và toàn bộ trao đổi                                             |
| RES, REL, SEC, TIM, TA, CS | Mã sáu module: Hỗ trợ, Độ tin cậy, An toàn, Vận chuyển, Thông tin sản phẩm, Đánh giá dịch vụ |
