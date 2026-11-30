# SESSION-035 · Phiên bản Node trên Vercel

Ngày 2026-11-30, Asia/Saigon. Vercel dùng Node 26.13.1 và npm báo EBADENGINE cho ràng buộc Node 22/24. Log được cung cấp dừng ở bước cài đặt. Vercel hiện dùng Node 26 mặc định cho project mới.

Ghim Node 24.x trong manifest và lockfile để dùng cùng major với cấu hình Render và Vercel đã bàn giao. Bổ sung cách đối chiếu commit, Root Directory và phiên bản build trong runbook.

Build frontend trên Node 24.12.0, kiểm tra manifest khớp lockfile và git diff --check đều đạt. Kiểm thử trên Vercel chờ deploy commit có thay đổi này.

Bản nháp commit `fix(deploy): pin Node 24 for Vercel builds`.
