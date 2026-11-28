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
