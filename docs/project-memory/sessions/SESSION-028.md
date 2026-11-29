# SESSION-028 · Khắc phục dev và cấu hình deploy tách

Ngày 2026-11-29, Asia/Saigon. Bắt đầu tại HEAD `29c3aa7`; working tree sạch, index trống.

## Hoàn tất

- Tái hiện `npm run dev` tại repository root lỗi `Missing script: "dev"`. Thêm root script chạy `npm run dev -w frontend`; backend tiếp tục chạy riêng và build trước start.
- Thêm `vercel.json` root để fallback route SPA về `index.html`. Cập nhật README và runbook với root directory, install/build/output/start commands, biến môi trường Vercel/Render và MongoDB Atlas.
- Backend chỉ đọc `MONGO_URL` có database path. URI Atlas local thiếu path nên cấu hình không hợp lệ; thêm `/crosscare_demo` vào database path, giữ nguyên thông tin xác thực và options. Không lưu giá trị bí mật vào Git.
- Cập nhật trạng thái DEP-02/KI-013 là PARTIAL: cấu hình và hướng dẫn đã có, hosting thật chưa deploy.

## Kiểm tra

| Check | Result | Evidence |
| --- | --- | --- |
| `npm run dev` root trên cổng test thay thế | PASSED | Vite sẵn sàng trên 5179; HTTP 200 và nội dung app |
| Frontend build | PASSED | `npm run build -w frontend` |
| Backend build | PASSED | `npm run build -w backend` |
| Backend với MongoDB Atlas | PASSED | `/api/health` HTTP 200, `database: ok` |
| JSON config và `git diff --check` | PASSED | `package.json`, `vercel.json` hợp lệ; diff không lỗi whitespace |
| Render/Vercel deployment | NOT_RUN | Chưa có thao tác trên dịch vụ hosting thật |

Cổng 5173 đã được tiến trình Vite có sẵn sử dụng; smoke test frontend dùng cổng 5179 và không dừng tiến trình có sẵn. Các tiến trình test backend/frontend trên cổng thay thế đã được dừng bằng PID cụ thể.

## Git

Không stage, commit hoặc push. `backend/.env` bị Git bỏ qua; chỉ cập nhật database path, không đưa URI hay credential vào log.
