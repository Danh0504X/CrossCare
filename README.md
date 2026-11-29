# CrossCare

CrossCare là nguyên mẫu quản trị chất lượng dịch vụ CBEC phục vụ trình diễn khóa luận. Dữ liệu đơn hàng được giả lập và lưu trong MongoDB. Hai portal dùng chung API với xác thực và phân quyền theo dữ liệu.

## Chạy local

Yêu cầu Node.js 22.12+ trên nhánh 22 hoặc Node.js 24 và npm 11. Mở shell tại thư mục gốc và chạy:

```powershell
npm ci
npm run mongo:local
npm run demo:setup
npm run dev -w backend
```

MongoDB local cần replica set để chạy transaction. `npm run mongo:local` dùng MongoDB đã cài, mở replica set riêng ở `127.0.0.1:27018` và lưu dữ liệu ở `backend/data/mongo-demo`. Dịch vụ MongoDB khác trên `27017` vẫn dùng cấu hình và dữ liệu riêng. Nếu dùng replica set đã có, đặt `MONGO_URL` phù hợp và bỏ qua lệnh khởi động này.

`demo:setup` ghi `backend/.env` nếu chưa có và seed dữ liệu demo. Với tệp môi trường đã có, thêm `MONGO_URL=mongodb://127.0.0.1:27018/crosscare_demo?replicaSet=crosscareLocal` nếu cần. Giữ `JWT_SECRET` hiện tại.

Trong terminal thứ hai, chạy `npm run dev -w frontend`. Mở [CrossCare local](http://127.0.0.1:5173), [Swagger](http://127.0.0.1:3000/docs) hoặc [Health API](http://127.0.0.1:3000/api/health). Nếu đổi cổng, cập nhật `FRONTEND_ORIGIN` hoặc `VITE_API_URL` tương ứng.

## Tài khoản demo

| Email                    | Role              | Portal   |
| ------------------------ | ----------------- | -------- |
| admin@crosscare.test     | ADMIN             | Business |
| manager@crosscare.test   | MANAGER           | Business |
| support@crosscare.test   | SUPPORT_STAFF     | Business |
| logistics@crosscare.test | LOGISTICS_PARTNER | Business |
| customer@crosscare.test  | CUSTOMER          | Customer |

Màn hình đăng nhập tự điền email và mật khẩu khi chọn vai trò trên bản chạy Vite dev. Với database local mặc định `crosscare_demo` trên `127.0.0.1:27018`, chạy lại `npm run demo:setup` để cập nhật mật khẩu của năm tài khoản demo đã seed. MongoDB lưu mật khẩu dưới dạng hash. Database dùng cấu hình khác tiếp tục dùng `DEMO_PASSWORD` khi seed. Với bản build trình diễn trỏ vào database dùng mật khẩu demo mặc định, đặt `VITE_DEMO_AUTOFILL=true` khi build.

`npm run build` biên dịch hai workspace. `npm run typecheck`, `npm run lint` và `npm test` kiểm tra TypeScript, lint và kiểm thử backend. Chạy build trước Jest. Khi chỉnh backend, chạy lại `npm run dev -w backend` để biên dịch bản mới. Frontend có hot reload.

[Kiến trúc](docs/architecture/SYSTEM_ARCHITECTURE.md) · [Phạm vi](docs/requirements/PRODUCT_SCOPE.md) · [Trạng thái](docs/project-memory/PROJECT_STATE.md) · [Bàn giao](docs/project-memory/HANDOFF.md)

## Cấu trúc thư mục gốc

Dự án là monorepo dùng npm workspaces (ADR-006): một lần `npm ci` cài cho cả hai ứng dụng bằng một lockfile.

| Mục                                                     | Vai trò                                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `backend/`, `frontend/`                                 | Hai ứng dụng NestJS và React                                                   |
| `scripts/`                                              | Lệnh dùng chung: `demo:setup`, khởi động MongoDB local, kiểm thử bản phát hành |
| `docs/`                                                 | Kiến trúc, phạm vi, vận hành, Phase 08 và Project Memory                       |
| `package.json`, `package-lock.json`                     | Khai báo workspace, lệnh gốc và lockfile duy nhất                              |
| `eslint.config.mjs`, `.prettierignore`, `.editorconfig` | Lint và định dạng chung cho cả hai ứng dụng                                    |
| `AGENTS.md`, `README.md`                                | Hướng dẫn làm việc và hướng dẫn chạy                                           |
| `node_modules/`, `.npm-cache/`, `.playwright/`          | Thư mục sinh ra khi cài đặt và kiểm thử, Git bỏ qua                            |

## Tách backend trên Render và frontend trên hosting riêng

- Render dùng repository root cho cả workspace và lockfile. Build `npm ci --include=dev && npm run build -w backend`. Start `npm run start -w backend`. Đặt `HOST=0.0.0.0`, `NODE_ENV=production`, `SERVE_FRONTEND=false`, `JWT_SECRET`, `FRONTEND_ORIGIN` (origin frontend HTTPS chính xác) và `MONGO_URL`. Health check là `/api/health`.
- Frontend chạy build Vite với `VITE_API_URL=https://<backend>.onrender.com/api`. Publish `frontend/dist` và bật SPA fallback về `index.html` để đường dẫn như `/business/kpi` tải lại được.
- Khi chuyển Atlas, dùng URI `mongodb+srv://…/crosscare_demo`, cấp quyền đọc/ghi database cho database user và cấu hình IP access list cho backend. Việc đổi URI đổi database đích, nên cần nhập dữ liệu hoặc seed trên Atlas trước buổi demo. Atlas và hosting chưa được chạy trong phiên local này.

## Nhập dữ liệu từ SQLite

Đặt `MONGO_URL` trỏ tới database MongoDB trống rồi chạy từ repository root:

```powershell
npm run db:import:sqlite -w backend -- prisma/dev.db
```

Đường dẫn tính từ workspace backend. Trình nhập đọc SQLite ở chế độ chỉ đọc, giữ ID, quan hệ, thời gian và ảnh, và từ chối database MongoDB đã có dữ liệu CrossCare. Chỉ lệnh nhập một lần dùng thư viện SQLite tích hợp sẵn của Node.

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

Số liệu phản ánh dữ liệu vận hành giả lập. Seed mặc định giữ trải nghiệm đi từ dữ liệu nền. Với database MongoDB dành riêng cho buổi trình diễn, chạy thêm `npm run db:seed:demo -w backend` để có mẫu cho cả 18 KPI. Các thao tác sau đó được lưu bình thường.

## Chạy bản build và phục hồi dữ liệu

Xem [Runbook triển khai](docs/operations/DEPLOYMENT.md) để chạy frontend và backend cùng origin, quản lý cấu hình lưu trữ MongoDB và kiểm tra bản phát hành trên trình duyệt. [Báo cáo tổng kết](docs/operations/RELEASE_REPORT.md) ghi kết quả của cả bảy phase.
