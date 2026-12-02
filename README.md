# CrossCare Academy

Frontend hiện tại là mô phỏng thực tập CBEC với 150 hồ sơ. Chạy `npm ci` rồi `npm run dev -w frontend` và mở địa chỉ Vite in ra. Build bằng `npm run build -w frontend` để tạo website tĩnh trong `frontend/dist`. Tiến độ được lưu trong trình duyệt. Để kiểm tra trên Windows có Edge, chạy `node scripts/verify-academy.mjs` sau khi build và đặt bộ nguồn `Newdemo` trong thư mục gốc.

[Tình trạng triển khai và bằng chứng kiểm thử](docs/frontend-redesign/IMPLEMENTATION_STATUS.md)

## Hệ thống CrossCare trước Academy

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

Nếu dùng Atlas, bỏ qua `npm run mongo:local` và đặt `MONGO_URL` trong `backend/.env` thành URI Atlas có tên database, ví dụ `mongodb+srv://<user>:<password>@<cluster>/crosscare_demo?retryWrites=true&w=majority`. Thay các giá trị mẫu, giữ `JWT_SECRET` hiện tại và không đưa URI có thông tin xác thực vào Git. Chỉ chạy `npm run demo:setup` khi muốn seed đúng database demo đã chọn.

Chạy lại `npm run demo:setup` trên database demo đã có sẽ điền các trường KPI còn thiếu của đơn mẫu DEMO-701/702 mà không ghi đè dữ liệu khác. `npm run ui:capture` (cần build frontend/backend và MongoDB local) chụp giao diện năm vai trò ở desktop và mobile vào `.playwright/ui-capture`.

Trong terminal thứ hai, chạy `npm run dev` để khởi động frontend. Lệnh này tương đương `npm run dev -w frontend`; backend chạy riêng ở terminal thứ nhất và được build trước khi start. Mở [CrossCare local](http://127.0.0.1:5173), [Swagger](http://127.0.0.1:3000/docs) hoặc [Health API](http://127.0.0.1:3000/api/health). Nếu đổi cổng, cập nhật `FRONTEND_ORIGIN` hoặc `VITE_API_URL` tương ứng.

## Tài khoản demo

| Email                    | Role              | Portal   |
| ------------------------ | ----------------- | -------- |
| admin@crosscare.test     | ADMIN             | Business |
| manager@crosscare.test   | MANAGER           | Business |
| support@crosscare.test   | SUPPORT_STAFF     | Business |
| logistics@crosscare.test | LOGISTICS_PARTNER | Business |
| customer@crosscare.test  | CUSTOMER          | Customer |

Admin quản lý tài khoản, dữ liệu nền (nhà bán, sản phẩm, đơn hàng, phương thức giao nhận) và cấu hình hệ thống: mở/đóng khảo sát, phiên bản chính sách SEC, phiên bản giao diện TA và ngưỡng KPI. Admin xem các module nghiệp vụ để giám sát nhưng không phê duyệt hay xử lý hồ sơ. Manager phê duyệt, xử lý nghiệp vụ và nhiệm vụ cải thiện cùng CSKH và đối tác vận chuyển.

Màn hình đăng nhập tự điền email và mật khẩu công khai của vai trò demo đã chọn. MongoDB chỉ lưu hash. Chạy lại seed nền trên database demo để đồng bộ hash cho năm tài khoản mẫu hiện có. [Hướng dẫn cho Render và Atlas](docs/operations/DEPLOYMENT.md#đồng-bộ-tài-khoản-demo-trên-atlas)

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

## Tách backend trên Render và frontend trên Vercel

- **Cả hai project dùng repository root** làm Root Directory để dùng npm workspaces và `package-lock.json`. Không đặt Root Directory thành `backend` hoặc `frontend`.
- **Render Web Service (backend):** Build Command `npm ci --include=dev && npm run build -w backend`; Start Command `npm run start -w backend`; Health Check Path `/api/health`. Đặt `HOST=0.0.0.0`, `NODE_ENV=production`, `SERVE_FRONTEND=false`, `JWT_SECRET` (ít nhất 32 ký tự), `FRONTEND_ORIGIN=https://<ten-mien-vercel>` (không có dấu `/` cuối), và `MONGO_URL` là MongoDB Atlas URI có tên database. Render tự cấp `PORT`; không cần tự đặt.
- **Vercel (frontend):** Install Command `npm ci --include=dev`; Build Command `npm run build -w frontend`; Output Directory `frontend/dist`. Đặt biến build `VITE_API_URL=https://<ten-backend>.onrender.com/api`. File [vercel.json](vercel.json) cấu hình fallback SPA để tải lại các route như `/business/kpi`.
- `npm ci --include=dev` cài dependency theo lockfile cho cả hai workspace, bao gồm công cụ build. Nếu cài thủ công ở máy local chưa cần đồng bộ lockfile, dùng `npm install --include=dev`. Khi deploy, ưu tiên `npm ci` để kết quả khớp lockfile.
- Atlas phải cho phép backend kết nối và database user cần quyền đọc/ghi database. Đổi URI sẽ đổi database đích; chỉ seed hoặc phục hồi khi đã chọn đúng database demo. Kết nối Atlas từ backend local đã được kiểm tra, nhưng deploy Render/Vercel thật vẫn cần smoke test trước khi trình diễn.

## Kịch bản demo TIM/RES

1. Đăng nhập bằng Customer và mở **Vận chuyển**. Với đơn `CC-1001`, nhập ngày cần nhận và gửi yêu cầu đổi phương thức giao nhận.
2. Trong Business Portal, Logistics hoặc Manager mở cùng đơn để duyệt yêu cầu, cập nhật ETA và ghi mốc vận chuyển. Customer có thể xem kết quả trong hành trình và hộp thông báo.
3. Customer mở **Hỗ trợ khách hàng**, tạo yêu cầu cho đơn và nhập thông tin bằng chứng. Manager phân công hồ sơ nếu cần. Nhân viên phụ trách hoặc quản lý có thể trả lời và đề xuất phương án kèm chi phí.
4. Manager duyệt phương án. Customer chọn hoặc từ chối. Nhân viên phụ trách hoặc quản lý đánh dấu hoàn tất sau khi có phương án được chọn. Các chi phí và kết quả thực hiện trong kịch bản đều là dữ liệu giả lập.

## Kịch bản demo REL/SEC

1. Customer mở **Độ tin cậy đơn hàng**, chọn đơn `CC-1003` và yêu cầu điều chỉnh biến thể, số lượng hoặc mã nhận hàng. Manager duyệt, rồi nhập thông tin kiện hàng thực tế để đối chiếu.
2. Logistics có thể chuyển đơn sang vận chuyển khi kiểm chứng khớp và các yêu cầu điều chỉnh đã được xử lý. Với đơn đã giao như `CC-1002`, Customer xác nhận nhận đúng hoặc báo sai/thiếu. Manager xem số phản hồi, tỷ lệ sai/thiếu và mức rủi ro của nhà bán.
3. Customer mở **An toàn và riêng tư** để xem mục đích sử dụng, thay đổi lựa chọn tùy chọn và gửi báo cáo sự cố. Admin công bố phiên bản chính sách mới. Manager bắt đầu xác minh sự cố và ghi kết quả. Customer theo dõi báo cáo của mình.

## Kịch bản demo TA/CS

1. Manager mở **Thông tin sản phẩm**, chọn sản phẩm và lưu bản tiếng Việt với ảnh PNG/JPEG tối đa 2 MiB. Kiểm tra ảnh và nội dung, nhập ghi chú, rồi công bố. Hai cạnh ảnh cần đạt tối thiểu 640 × 480 px theo chiều dài và chiều ngắn.
2. Customer mở trang tương ứng, xem nội dung đã công bố và chấm điểm hình ảnh hoặc báo ảnh mờ/nội dung khó hiểu. Admin tạo và áp dụng biến thể bố cục Gọn hoặc Chi tiết; Manager xem phản hồi theo phiên bản.
3. Customer vào **Đánh giá dịch vụ** để chấm điểm cho đơn đã giao, hồ sơ hỗ trợ đã hoàn tất hoặc trả lời 25 mục khảo sát chất lượng demo. Manager xem Mean, CSAT, CES và trung bình từng mục. Admin mở hoặc đóng từng loại khảo sát.
4. Customer gửi góp ý. Manager phân loại, phản hồi, tạo nhiệm vụ cải thiện rồi ghi kết quả để Customer theo dõi.

## Báo cáo 18 KPI

Đăng nhập bằng Manager hoặc Admin, mở **Báo cáo KPI**, chọn khoảng ngày theo giờ Việt Nam và lọc module. Bảng hiển thị kết quả, cỡ mẫu, ngưỡng và công thức. Có thể tải CSV của phần đang lọc. Admin chỉnh ngưỡng; Manager và Admin ghi lượt rà soát phạm vi để tính SEC1.

Số liệu phản ánh dữ liệu vận hành giả lập. Seed mặc định giữ trải nghiệm đi từ dữ liệu nền. Với database MongoDB dành riêng cho buổi trình diễn, chạy thêm `npm run db:seed:demo -w backend` để có mẫu cho cả 18 KPI. Các thao tác sau đó được lưu bình thường.

## Chạy bản build và phục hồi dữ liệu

Xem [Runbook triển khai](docs/operations/DEPLOYMENT.md) để chạy frontend và backend cùng origin, quản lý cấu hình lưu trữ MongoDB và kiểm tra bản phát hành trên trình duyệt. [Báo cáo tổng kết](docs/operations/RELEASE_REPORT.md) ghi kết quả của cả bảy phase.
