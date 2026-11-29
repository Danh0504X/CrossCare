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

Mở terminal thứ hai và chạy `npm run dev` để khởi động frontend (tương đương `npm run dev -w frontend`). Backend tự build trước khi start. URI local mặc định đặt trong `backend/.env`:

```dotenv
MONGO_URL=mongodb://127.0.0.1:27018/crosscare_demo?replicaSet=crosscareLocal
```

Kiểm tra `GET /api/health` ở cổng backend. Nếu dùng MongoDB local trên replica set khác, thay URI và bỏ qua `mongo:local`. Lệnh này giữ dữ liệu riêng ở `backend/data/mongo-demo`.

Nếu dùng Atlas thay local, bỏ qua `npm run mongo:local` và đặt `MONGO_URL` trong `backend/.env` thành URI Atlas có tên database, ví dụ `mongodb+srv://<user>:<password>@<cluster>/crosscare_demo?retryWrites=true&w=majority`. Backend cần database path (`/crosscare_demo`); chỉ chạy `npm run demo:setup` nếu chủ ý seed database Atlas đó.

## Tách frontend Vercel và backend Render

Hai hosting project cần dùng repository root làm Root Directory để npm tìm thấy workspace manifest và lockfile; không đặt root thành thư mục con.

1. Tạo database Atlas, database user có quyền đọc/ghi, và cho phép kết nối từ backend theo chính sách IP access list. Đặt `MONGO_URL` thành URI dạng `mongodb+srv://<user>:<password>@<cluster>/crosscare_demo?retryWrites=true&w=majority`. Thay giá trị mẫu, không đưa URI có thông tin xác thực vào Git. [Kết nối Atlas](https://www.mongodb.com/docs/atlas/driver-connection/)
2. Tạo **Render Web Service** từ repository. Dùng các lệnh:

   | Trường Render | Giá trị |
   | --- | --- |
   | Root Directory | repository root |
   | Build Command | `npm ci --include=dev && npm run build -w backend` |
   | Start Command | `npm run start -w backend` |
   | Health Check Path | `/api/health` |

   Đặt environment variables: `HOST=0.0.0.0`, `NODE_ENV=production`, `SERVE_FRONTEND=false`, `JWT_SECRET` (ít nhất 32 ký tự), `MONGO_URL` (Atlas URI đầy đủ), và `FRONTEND_ORIGIN=https://<ten-mien-vercel>` (chỉ origin, không có slash cuối). Render tự cấp `PORT`, không nhập biến này bằng tay. [Render Web Services](https://render.com/docs/web-services) · [Render monorepo](https://render.com/docs/monorepo-support)
3. Tạo **Vercel Project** từ cùng repository, vẫn dùng repository root. Cấu hình:

   | Trường Vercel | Giá trị |
   | --- | --- |
   | Install Command | `npm ci --include=dev` |
   | Build Command | `npm run build -w frontend` |
   | Output Directory | `frontend/dist` |
   | Environment Variable | `VITE_API_URL=https://<ten-backend>.onrender.com/api` |

   Root [`vercel.json`](../../vercel.json) áp dụng SPA fallback về `index.html`, để tải lại các URL frontend trực tiếp vẫn hoạt động. Đặt `FRONTEND_ORIGIN` trên Render bằng đúng domain Vercel Production đang dùng.
4. Sau deploy, kiểm tra `https://<ten-backend>.onrender.com/api/health`, mở trang Vercel, đăng nhập và tải lại một route sâu như `/business/kpi`. Seed chỉ chạy có chủ đích trên database demo, không chạy trong build.

Khi đổi URI sang Atlas, database đích sẽ khác local. Dùng seed chỉ khi muốn tạo dữ liệu demo mới, hoặc dùng sao lưu và phục hồi MongoDB để chuyển dữ liệu hiện tại.

## Sao lưu và khôi phục

Đối với MongoDB đang vận hành, dùng backup của môi trường đích hoặc MongoDB Database Tools. Phục hồi vào database riêng trước, kiểm tra health, đăng nhập, quyền và 18 KPI rồi mới đổi URI. Kết nối Atlas và health local đã được xác minh. Backup/restore Atlas và triển khai Render/Vercel chưa được kiểm nghiệm trong phiên này.

## Kiểm tra release

Chạy `npm run build`, `npm run typecheck`, `npm run lint`, `npm test` và `npm run test:release`. Hai suite runtime mặc định dùng MongoDB local trên 27018. Có thể trỏ `MONGO_TEST_URL` vào một replica set loopback khác. Bài test tự tạo database có tên riêng và dọn database kiểm thử do chính nó tạo. Edge là mặc định trên Windows. Bản cùng origin có thể chạy bằng `SERVE_FRONTEND=true` và build frontend với `VITE_API_URL=/api`.
