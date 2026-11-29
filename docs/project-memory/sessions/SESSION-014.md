# SESSION-014 · Kiểm tra khởi động backend local

Ngày 2026-11-29, Asia/Saigon. Checkpoint đầu phiên đã xác minh bằng Git là `8b4ddb8`. Phạm vi vận hành local trong Phase 08.

- `npm run dev -w backend` biên dịch thành công, sau đó lỗi `ECONNREFUSED 127.0.0.1:27018` vì MongoDB replica set local chưa lắng nghe.
- `npm run mongo:local` khởi động replica set `crosscareLocal`. Chạy lại backend thành công, `GET /api/health` trả HTTP 200 với `status` và `database` đều `ok`.
- Không cần sửa mã, đổi cấu hình hay chạy seed. Kiểm thử toàn bộ NOT_RUN vì lần kiểm tra này tập trung vào startup và health API.
