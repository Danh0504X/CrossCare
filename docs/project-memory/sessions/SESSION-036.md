# SESSION-036 · Cài đặt workspace trên Vercel

Ngày 2026-11-30, Asia/Saigon. Log Vercel dừng ở `tsc: command not found` (exit 127). TypeScript nằm trong dev dependencies của workspace root. Khai báo rõ install, build, output và preset Vite trong `vercel.json`. Root Directory của Vercel phải là thư mục gốc repo.

`npm ci --include=dev --offline` trong thư mục kiểm thử sạch, với `NODE_ENV=production` và `npm_config_omit=dev`, đã cài và nạp được TypeScript. Lệnh build trong `vercel.json` tạo `frontend/dist/index.html` trên Node 24. Kiểm thử triển khai Vercel chờ commit được push.
