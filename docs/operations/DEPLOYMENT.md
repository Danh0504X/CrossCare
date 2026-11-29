# Vận hành CrossCare với MongoDB

Mô hình hiện tại dùng Node/NestJS và Mongoose. MongoDB có thể là replica set local hoặc Atlas. Cả hai dùng `MONGO_URL` ở backend và cần tên database trong URI. Frontend chỉ nhận `VITE_API_URL`, không nhận URI database.

## Chạy local

Chạy từ repository root. `mongo:local` dùng bản mongod đã cài và tạo replica set riêng chỉ nhận kết nối loopback. Có thể đặt `MONGOD_PATH` khi binary không nằm trên PATH hay thư mục cài đặt Windows mặc định.

```powershell
npm ci
npm run mongo:local
npm run demo:setup
npm run dev -w backend
```

Ở terminal khác chạy `npm run dev -w frontend`. URI local mặc định đặt trong `backend/.env`:

```dotenv
MONGO_URL=mongodb://127.0.0.1:27018/crosscare_demo?replicaSet=crosscareLocal
```

Kiểm tra `GET /api/health` ở cổng backend. Nếu dùng MongoDB local trên replica set khác, thay URI và bỏ qua `mongo:local`. Lệnh này giữ dữ liệu riêng ở `backend/data/mongo-demo`.

## Chuyển sang Atlas và Render

1. Chọn database Atlas, tạo database user có quyền đọc/ghi database đã chọn và thêm nguồn kết nối của backend vào Atlas IP access list. Đặt `MONGO_URL=mongodb+srv://…/crosscare_demo` trong môi trường backend. Tên database phải có trong URI. [Kết nối Atlas](https://www.mongodb.com/docs/atlas/driver-connection/)
2. Với Render, giữ Root Directory là repository root để dùng lockfile chung. Build `npm ci --include=dev && npm run build -w backend`, Start `npm run start -w backend`. Đặt `HOST=0.0.0.0`, `NODE_ENV=production`, `SERVE_FRONTEND=false`, `JWT_SECRET`, `MONGO_URL`, và `FRONTEND_ORIGIN` là origin frontend chính xác. Dùng `/api/health` để kiểm tra. [Render Web Services](https://render.com/docs/web-services) · [Render monorepo](https://render.com/docs/monorepo-support)
3. Hosting frontend build Vite với `VITE_API_URL=https://<backend>.onrender.com/api`, publish `frontend/dist` và bật SPA fallback. Các lệnh seed chỉ chạy cho database demo. Nếu cần seed trên Render, opt in qua `ALLOW_DEMO_SEED=true` và `DEMO_PASSWORD` rồi chạy hai lệnh seed có chủ đích.

Khi đổi URI sang Atlas, dữ liệu local vẫn nằm ở local. Nhập bộ demo SQLite cũ vào Atlas trống hoặc dùng cơ chế sao lưu/khôi phục MongoDB để đưa dữ liệu MongoDB local hiện tại lên đích.

## Nhập một lần và khôi phục

`npm run db:import:sqlite -w backend -- prisma/dev.db` đọc tệp cũ ở chế độ chỉ đọc và nhập vào MongoDB CrossCare trống trong transaction. Khi dùng đường dẫn khác, tính từ thư mục backend hoặc cung cấp đường dẫn tuyệt đối. Giữ bản SQLite làm bản đối chiếu.

Đối với MongoDB đang vận hành, dùng backup của môi trường đích hoặc MongoDB Database Tools. Phục hồi vào database riêng trước, kiểm tra health, đăng nhập, quyền và 18 KPI rồi mới đổi URI. Restart persistence đã được kiểm tra local. Backup/restore Atlas và truy cập từ Render chưa được kiểm nghiệm trong phiên này.

## Kiểm tra release

Chạy `npm run build`, `npm run typecheck`, `npm run lint`, `npm test` và `npm run test:release`. Hai suite runtime mặc định dùng MongoDB local trên 27018. Có thể trỏ `MONGO_TEST_URL` vào một replica set loopback khác. Bài test tự tạo database có tên riêng và dọn database kiểm thử do chính nó tạo. Edge là mặc định trên Windows. Bản cùng origin có thể chạy bằng `SERVE_FRONTEND=true` và build frontend với `VITE_API_URL=/api`.
