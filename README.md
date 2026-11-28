# CrossCare

CrossCare là nguyên mẫu quản trị chất lượng dịch vụ CBEC phục vụ trình diễn khóa luận. Dữ liệu đơn hàng được giả lập và lưu trong SQLite. Hai portal dùng chung API với xác thực và phân quyền theo dữ liệu.

## Chạy local

Yêu cầu Node.js 22.12+ trên nhánh 22 hoặc Node.js 24 và npm 11. Mở shell tại thư mục gốc và chạy:

```powershell
npm ci
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (!(Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
```

Mở `backend/.env`, điền `JWT_SECRET` ngẫu nhiên tối thiểu 32 ký tự và `DEMO_PASSWORD` từ 12 đến 128 ký tự. Có thể sinh giá trị ngẫu nhiên bằng `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Các tệp môi trường được Git bỏ qua.

```powershell
npm run db:generate -w backend
npm run db:migrate -w backend
npm run db:seed -w backend
npm run dev -w backend
```

Trong terminal thứ hai, chạy `npm run dev -w frontend`. Mở [CrossCare local](http://127.0.0.1:5173), [Swagger](http://127.0.0.1:3000/docs) hoặc [Health API](http://127.0.0.1:3000/api/health). Nếu đổi cổng, cập nhật `FRONTEND_ORIGIN` hoặc `VITE_API_URL` tương ứng.

## Tài khoản demo

| Email                    | Role              | Portal   |
| ------------------------ | ----------------- | -------- |
| admin@crosscare.test     | ADMIN             | Business |
| manager@crosscare.test   | MANAGER           | Business |
| support@crosscare.test   | SUPPORT_STAFF     | Business |
| logistics@crosscare.test | LOGISTICS_PARTNER | Business |
| customer@crosscare.test  | CUSTOMER          | Customer |

Dùng giá trị `DEMO_PASSWORD` đã khai báo khi seed lần đầu. Seed có thể chạy lại và giữ dữ liệu hiện có, bao gồm hash mật khẩu. Đường dẫn SQLite mặc định là `backend/prisma/dev.db`.

`npm run build` biên dịch hai workspace. `npm run typecheck`, `npm run lint` và `npm test` kiểm tra TypeScript, lint và kiểm thử backend. Chạy build trước Jest. Khi chỉnh backend, chạy lại `npm run dev -w backend` để biên dịch bản mới. Frontend có hot reload.

[Kiến trúc](docs/architecture/SYSTEM_ARCHITECTURE.md) · [Phạm vi](docs/requirements/PRODUCT_SCOPE.md) · [Trạng thái](docs/project-memory/PROJECT_STATE.md) · [Bàn giao](docs/project-memory/HANDOFF.md)

## Nâng cấp database Phase 1

Chạy lại `npm run db:generate -w backend` và `npm run db:migrate -w backend` trước khi build và khởi động. Migration giữ nguyên bản ghi hiện có. Ngày dự kiến và ngày giao thực tế chỉ được seed khi tạo đơn mới. Bộ kiểm thử HTTP dùng SQLite tạm và tài khoản thử riêng để kiểm tra cách ly đơn hàng.

## Kịch bản demo TIM/RES

1. Đăng nhập bằng Customer và mở **Vận chuyển**. Với đơn `CC-1001`, nhập ngày cần nhận và gửi yêu cầu đổi phương thức giao nhận.
2. Trong Business Portal, Logistics hoặc Manager mở cùng đơn để duyệt yêu cầu, cập nhật ETA và ghi mốc vận chuyển. Customer có thể xem kết quả trong hành trình và hộp thông báo.
3. Customer mở **Hỗ trợ khách hàng**, tạo yêu cầu cho đơn và nhập thông tin bằng chứng. Manager phân công hồ sơ nếu cần. Nhân viên phụ trách hoặc quản lý có thể trả lời và đề xuất phương án kèm chi phí.
4. Manager duyệt phương án. Customer chọn hoặc từ chối. Nhân viên phụ trách hoặc quản lý đánh dấu hoàn tất sau khi có phương án được chọn. Các chi phí và kết quả thực hiện trong kịch bản đều là dữ liệu giả lập.

## Kịch bản demo REL/SEC

1. Customer mở **Độ tin cậy đơn hàng**, chọn đơn `CC-1003` và yêu cầu điều chỉnh biến thể, số lượng hoặc mã nhận hàng. Manager duyệt, rồi nhập thông tin kiện hàng thực tế để đối chiếu.
2. Logistics có thể chuyển đơn sang vận chuyển khi kiểm chứng khớp và các yêu cầu điều chỉnh đã được xử lý. Với đơn đã giao như `CC-1002`, Customer xác nhận nhận đúng hoặc báo sai/thiếu. Manager xem số phản hồi, tỷ lệ sai/thiếu và mức rủi ro của nhà bán.
3. Customer mở **An toàn và riêng tư** để xem mục đích sử dụng, thay đổi lựa chọn tùy chọn và gửi báo cáo sự cố. Manager có thể công bố phiên bản chính sách mới, bắt đầu xác minh và ghi kết quả. Customer theo dõi báo cáo của mình.

## Kịch bản demo TA/CS

1. Manager mở **Thông tin sản phẩm**, chọn sản phẩm và lưu bản tiếng Việt với ảnh PNG/JPEG tối đa 2 MiB. Kiểm tra ảnh và nội dung, nhập ghi chú, rồi công bố. Hai cạnh ảnh cần đạt tối thiểu 640 × 480 px theo chiều dài và chiều ngắn.
2. Customer mở trang tương ứng, xem nội dung đã công bố và chấm điểm hình ảnh hoặc báo ảnh mờ/nội dung khó hiểu. Manager có thể áp dụng biến thể bố cục Gọn hoặc Chi tiết và xem phản hồi theo phiên bản.
3. Customer vào **Đánh giá dịch vụ** để chấm điểm cho đơn đã giao, hồ sơ hỗ trợ đã hoàn tất hoặc trả lời 25 mục khảo sát chất lượng demo. Manager xem Mean, CSAT, CES và trung bình từng mục.
4. Customer gửi góp ý. Manager phân loại, phản hồi, tạo nhiệm vụ cải thiện rồi ghi kết quả để Customer theo dõi.

## Báo cáo 18 KPI

Đăng nhập bằng Manager hoặc Admin, mở **Báo cáo KPI**, chọn khoảng ngày theo giờ Việt Nam và lọc module. Bảng hiển thị kết quả, cỡ mẫu, ngưỡng và công thức. Có thể tải CSV của phần đang lọc. Quản lý có thể chỉnh ngưỡng hoặc ghi lượt rà soát phạm vi để tính SEC1.

Số liệu phản ánh dữ liệu vận hành giả lập. Seed mặc định giữ trải nghiệm đi từ dữ liệu nền. Với SQLite dành riêng cho buổi trình diễn, chạy thêm `npm run db:seed:demo -w backend` để có mẫu cho cả 18 KPI. Các thao tác sau đó được lưu bình thường.

## Chạy bản build và phục hồi dữ liệu

Xem [Runbook triển khai](docs/operations/DEPLOYMENT.md) để chạy frontend và backend cùng origin, diễn tập sao lưu/phục hồi SQLite và kiểm tra bản phát hành trên trình duyệt. [Báo cáo tổng kết](docs/operations/RELEASE_REPORT.md) ghi kết quả của cả bảy phase.
