# SESSION-012 · Gỡ trình nhập dữ liệu cũ

Ngày 2026-11-29, Asia/Saigon. HEAD đầu phiên `8b4ddb8`. Giữ các thay đổi tài liệu và ảnh có sẵn trong working tree.

- Gỡ `backend/seed/import-sqlite.ts`, lệnh npm liên quan, biến `DATABASE_URL` cũ trong môi trường local và hướng dẫn nhập đang hiển thị.
- MongoDB là nguồn dữ liệu duy nhất trong mã chạy và công cụ vận hành. Giữ tệp dữ liệu cũ và nhật ký lịch sử để tránh xóa dữ liệu không thể khôi phục bằng Git.
- Typecheck, lint, build và 15/15 test Jest đạt. Edge kiểm thử bản build, hai portal, sáu module, 18 KPI và dữ liệu MongoDB sau restart.
- Dự thảo commit `chore(database): remove the legacy SQLite importer`. Chưa stage hoặc commit.
