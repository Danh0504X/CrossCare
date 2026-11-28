# Vận hành bản trình diễn CrossCare

CrossCare có thể chạy bằng một tiến trình NestJS phục vụ cả frontend đã build và API cùng origin. SQLite cần một thư mục bền vững, có quyền đọc/ghi cho tiến trình. Ví dụ dùng PowerShell từ thư mục gốc, Node 22.12+ trên nhánh 22 hoặc Node 24, npm 11.

## Chuẩn bị và chạy

1. Chạy `npm ci` và `npm run db:generate -w backend`.
2. Tạo thư mục dữ liệu hoặc dùng ổ lưu trữ bền vững do môi trường triển khai cấp. Đặt `DATABASE_URL` là đường dẫn tuyệt đối đến tệp `.db`, `JWT_SECRET` ngẫu nhiên tối thiểu 32 ký tự và `FRONTEND_ORIGIN` bằng origin trình duyệt sẽ truy cập. Giữ các giá trị này trong biến môi trường hoặc tệp backend/.env riêng.
3. Chạy migration và build. Ví dụ bên dưới dùng một tệp demo mới trong workspace.

```powershell
New-Item -ItemType Directory -Force backend/data | Out-Null
$env:DATABASE_URL = 'file:' + (Join-Path (Resolve-Path backend/data).Path 'release-demo.db')
npm run db:migrate -w backend
```

Với database dành riêng cho trình diễn, thiết lập `DEMO_PASSWORD` trước khi chạy hai lệnh seed. Các lệnh seed chỉ chạy trong môi trường chuẩn bị demo. Lệnh thứ hai thêm hai đơn mẫu, nội dung ảnh thử nghiệm, khảo sát, sự cố, rà soát và hồ sơ để cả 18 KPI có mẫu. Chạy lại giữ trạng thái đã thao tác.

```powershell
npm run db:seed -w backend
npm run db:seed:demo -w backend
$env:VITE_API_URL = '/api'
npm run build
$env:NODE_ENV = 'production'
$env:SERVE_FRONTEND = 'true'
$env:FRONTEND_ORIGIN = 'http://127.0.0.1:3000'
npm run start -w backend
```

Mở **http://127.0.0.1:3000**. `GET /api/health` kiểm tra kết nối SQLite. Kiểm tra sâu bằng cách đăng nhập Manager, mở `/business/kpi` và lọc từ ngày 24 đến 30/11/2026. Đăng nhập Customer để xem hai đơn `DEMO-701` và `DEMO-702`. Dùng `CC-1003` khi cần thực hiện điều chỉnh, kiểm chứng và vận chuyển mới.

Để chạy trên hạ tầng đã cấp, giữ **một** instance backend. Đặt TLS và tên miền ở reverse proxy của hạ tầng rồi chuyển yêu cầu đến cổng ứng dụng. Dùng loopback khi proxy cùng máy, hoặc đặt `HOST=0.0.0.0` trên mạng riêng nếu proxy khác máy. Đặt `FRONTEND_ORIGIN` bằng origin HTTPS thực tế. Bản build mặc định tìm frontend/dist cạnh workspace backend; có thể đặt `FRONTEND_DIST` nếu lưu bundle ở nơi khác. Lệnh seed chỉ dành cho database demo. Swagger có trong môi trường phát triển.

## Sao lưu và phục hồi

`db:copy` dùng SQLite `VACUUM INTO` để chụp dữ liệu đã commit, kể cả dữ liệu còn trong WAL, rồi kiểm tra toàn vẹn và khóa ngoại. Đích phải là đường dẫn `.db` mới. Lưu bản sao trên vùng lưu trữ riêng phù hợp với dữ liệu của môi trường. [Tài liệu SQLite VACUUM](https://www.sqlite.org/lang_vacuum.html)

```powershell
npm run db:copy -- backend/data/release-demo.db backend/data/release-demo-backup.db
npm run db:copy -- backend/data/release-demo-backup.db backend/data/release-demo-restored.db
```

Để chuyển sang bản phục hồi, dừng backend đang dùng tệp cũ, trỏ `DATABASE_URL` đến tệp phục hồi, chạy migration nếu phiên bản ứng dụng yêu cầu, rồi khởi động lại. Xác minh health, đăng nhập và đối chiếu số liệu với bản ghi trước khi chuyển. Giữ tệp gốc và bản sao để có đường quay lại.

## Kiểm tra bản phát hành

```powershell
npm run db:generate -w backend
$env:VITE_API_URL = '/api'
npm run build
npm run typecheck
npm run lint
npm test
npm run test:release
```

Windows dùng Edge có sẵn. Môi trường khác cần Chromium của Playwright (`npx playwright install chromium`), hoặc đặt `CROSSCARE_BROWSER_CHANNEL` cho trình duyệt phù hợp. Bài kiểm tra tạo database tạm, chạy migration và seed, tải bundle production và diễn tập phục hồi. Kịch bản kết thúc bằng so sánh báo cáo KPI trước và sau khởi động từ bản phục hồi.
