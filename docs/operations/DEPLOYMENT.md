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

   | Trường Render     | Giá trị                                            |
   | ----------------- | -------------------------------------------------- |
   | Root Directory    | Để trống, dùng repository root                     |
   | Runtime           | Node                                               |
   | Build Command     | `npm ci --include=dev && npm run build -w backend` |
   | Start Command     | `npm run start -w backend`                         |
   | Health Check Path | `/api/health`                                      |

   Đặt environment variables: `NODE_VERSION=24`, `HOST=0.0.0.0`, `NODE_ENV=production`, `SERVE_FRONTEND=false`, `JWT_SECRET` (ít nhất 32 ký tự), `MONGO_URL` (Atlas URI đầy đủ), và `FRONTEND_ORIGIN=https://<ten-mien-vercel>` (chỉ origin, không có slash cuối). Render tự cấp `PORT`, không nhập biến này bằng tay. [Render Web Services](https://render.com/docs/web-services) · [Render monorepo](https://render.com/docs/monorepo-support)

3. Tạo **Vercel Project** từ cùng repository, vẫn dùng repository root. Cấu hình:

   | Trường Vercel        | Giá trị                                               |
   | -------------------- | ----------------------------------------------------- |
   | Root Directory       | Repository root                                       |
   | Framework Preset     | Vite                                                  |
   | Node.js Version      | 24.x                                                  |
   | Install Command      | `npm ci --include=dev`                                |
   | Build Command        | `npm run build -w frontend`                           |
   | Output Directory     | `frontend/dist`                                       |
   | Environment Variable | `VITE_API_URL=https://<ten-backend>.onrender.com/api` |

   Root [`vercel.json`](../../vercel.json) khai báo lệnh cài đặt, lệnh build và thư mục output ở bảng trên, đồng thời áp dụng SPA fallback về `index.html`, để tải lại các URL frontend trực tiếp vẫn hoạt động. Đặt `FRONTEND_ORIGIN` trên Render bằng đúng domain Vercel Production đang dùng.

   CrossCare ghim Node `24.x` trong `package.json` ở thư mục gốc. Sau khi phát hành commit mới, kiểm tra Vercel dùng đúng commit và Root Directory. Khi chẩn đoán phiên bản, có thể tạm dùng Build Command `node -v && npm run build -w frontend` để thấy phiên bản trong log.

4. Sau deploy, kiểm tra `https://<ten-backend>.onrender.com/api/health`, mở trang Vercel, đăng nhập và tải lại một route sâu như `/business/kpi`. Seed chỉ chạy có chủ đích trên database demo, không chạy trong build.

Khi đổi URI sang Atlas, database đích sẽ khác local. Dùng seed chỉ khi muốn tạo dữ liệu demo mới, hoặc dùng sao lưu và phục hồi MongoDB để chuyển dữ liệu hiện tại.

## Đồng bộ tài khoản demo trên Atlas

Màn hình đăng nhập hiển thị email và mật khẩu công khai của năm tài khoản demo, đồng thời tự điền khi chọn vai trò. Hash của các mật khẩu này được tính sẵn trong `backend/seed/demo-password-hashes.ts`. Mỗi lần chạy, seed nền **xóa và tạo lại** năm tài khoản demo (`admin`, `manager`, `support`, `logistics`, `customer`) với ID cố định, nên đơn, ticket và thông báo mẫu vẫn liên kết đúng. Tên, trạng thái và mật khẩu đã sửa trên các tài khoản này sẽ trở về mặc định. Tài khoản tự tạo không bị ảnh hưởng. Seed dừng lại nếu email demo đang thuộc một tài khoản khác.

Từ shell của backend có `MONGO_URL` trỏ đúng Atlas demo, chạy từ thư mục gốc repo:

```bash
ALLOW_DEMO_SEED=true npm run db:seed -w backend
```

Nếu chạy trên máy local bằng PowerShell, nạp `MONGO_URL` của database demo vào môi trường cục bộ, đặt `$env:ALLOW_DEMO_SEED = 'true'` và chạy `npm run db:seed -w backend`. Cần các dev dependencies để chạy seed. Với database mới cần dữ liệu nghiệp vụ mẫu, tiếp tục chạy `npm run db:seed:demo -w backend` với cấu hình demo tương ứng.

Nếu đổi mật khẩu demo, cập nhật cả `demo-credentials.ts` và hash tương ứng; Jest kiểm tra hai file khớp nhau.

Chỉ dùng bộ tài khoản công khai này trên môi trường trình diễn. Các biến `DEMO_PASSWORD` và `VITE_DEMO_AUTOFILL` có thể gỡ khỏi cấu hình demo.

## Sao lưu và khôi phục

Đối với MongoDB đang vận hành, dùng backup của môi trường đích hoặc MongoDB Database Tools. Phục hồi vào database riêng trước, kiểm tra health, đăng nhập, quyền và 18 KPI rồi mới đổi URI. Kết nối Atlas và health local đã được xác minh. Backup/restore Atlas và triển khai Render/Vercel chưa được kiểm nghiệm trong phiên này.

## Kiểm tra release

Chạy `npm run build`, `npm run typecheck`, `npm run lint`, `npm test` và `npm run test:release`. Hai suite runtime mặc định dùng MongoDB local trên 27018. Có thể trỏ `MONGO_TEST_URL` vào một replica set loopback khác. Bài test tự tạo database có tên riêng và dọn database kiểm thử do chính nó tạo. Edge là mặc định trên Windows. Bản cùng origin có thể chạy bằng `SERVE_FRONTEND=true` và build frontend với `VITE_API_URL=/api`.

## Reset Demo local từ snapshot

Quản trị viên môi trường chạy các lệnh từ thư mục gốc. Tắt backend hoặc giữ nguyên URI làm việc trong lúc chuẩn bị bản mới. Dùng replica set local của dự án.

```powershell
npm run mongo:local
npm run demo:snapshot
npm run demo:reset -- <tên-snapshot-in-ra>
```

- `demo:snapshot` tạo một database `crosscare_snapshot_…` với tài khoản demo, dữ liệu mẫu và các chỉ mục. Lưu tên database sau khi lệnh thành công. Dùng snapshot làm nguồn đọc cho các lượt trình diễn.
- `demo:reset` tạo một database `crosscare_demo_run_…` mới từ snapshot đã hoàn tất. Mỗi lượt dùng một tên mới. Cả hai lệnh chỉ kết nối replica set `crosscareLocal` trên máy này.
- Để dùng bản vừa tạo, lưu lại URI hiện tại rồi đặt `MONGO_URL` của backend thành `mongodb://127.0.0.1:27018/<tên-database-mới>?replicaSet=crosscareLocal`. Khởi động lại backend và đăng nhập lại với tài khoản demo. Sau buổi trình diễn, quay về URI đã lưu và khởi động lại.
- Kiểm tra 18 KPI, trạng thái đơn và hành trình giao hàng trước khi chạy kịch bản. Lượt reset kế tiếp dùng lại tên snapshot ban đầu.

Trong cổng nghiệp vụ, Admin có thể vào **Dữ liệu nền → Reset Demo** để tạo bản demo mới. Đặt `DEMO_SNAPSHOT_DB` bằng tên snapshot hợp lệ trên cùng MongoDB với backend. Tính năng chỉ bật khi database đang chạy có tên `crosscare_demo` hoặc là bản `crosscare_demo_run_…` do công cụ tạo. Tài khoản MongoDB cần quyền đọc snapshot, tạo collection/chỉ mục và ghi vào database đích. Sau khi tạo, dùng tên database hiển thị để cập nhật `MONGO_URL` và khởi động lại backend. Trên Render, cập nhật biến môi trường sẽ triển khai lại dịch vụ. Có thể bỏ trống `DEMO_SNAPSHOT_DB` nếu chỉ muốn dùng ứng dụng demo với một database cố định.
