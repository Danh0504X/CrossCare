# Handoff · SESSION-007

CrossCare đã hoàn thành các hạng mục đã lên kế hoạch cho nguyên mẫu tại workspace. [Báo cáo tổng kết](../operations/RELEASE_REPORT.md) ghi kết quả các phase. [Runbook](../operations/DEPLOYMENT.md) ghi cách chạy, kiểm tra và phục hồi.

- Chạy `npm ci`, sinh Prisma Client, build với `VITE_API_URL=/api`, rồi chạy `npm run test:release` để kiểm tra bản production bằng Edge và SQLite tạm.
- Với database demo mới, dùng migration, seed nền và `npm run db:seed:demo -w backend`. Dùng `npm run db:copy -- nguồn.db đích-mới.db` để sao lưu hoặc phục hồi sang tệp mới.
- Triển khai trực tuyến cần một máy chủ đã cấp, TLS và ổ lưu trữ SQLite bền vững. Phạm vi đã xác minh trong phiên là bản build cùng origin trên loopback.
- Giữ bảng hỏi và dữ liệu demo phân biệt với kết quả nghiên cứu. [Known Issues](KNOWN_ISSUES.md) ghi các giới hạn.
- Xác minh Git log và quyền thao tác trước khi mở công việc tiếp theo.
