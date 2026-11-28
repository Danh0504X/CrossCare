# Handoff · SESSION-009

Phase 08-B đã hoàn tất và kiểm thử, chờ người dùng review và commit theo [Commit Draft](COMMIT_DRAFT.md). Thứ tự còn lại: 08-C → 08-D → 08-E theo [Báo cáo Phase 08](../phase-008/PHASE_008_REPORT.md#tiến-độ-khắc-phục).

- Database demo tạo trước 08-B cần chạy `npm run db:migrate -w backend`; nên sao lưu bằng `db:copy` trước. Migration chuyển câu trả lời dạng mảng sang dạng theo mã biến và đổi mã ngưỡng KPI, không xóa dữ liệu.
- Không viết câu chữ bảng hỏi chính thức. Khi có tài liệu, làm theo quy trình trong [ACADEMIC_ALIGNMENT](../phase-008/ACADEMIC_ALIGNMENT.md).
- 08-C: dùng service call trực tiếp, transaction ngắn, SQLite, polling và query invalidation; không thêm event bus, message queue hoặc WebSocket. Không tạo trùng cảnh báo, hồ sơ, khảo sát, thông báo.
- Build frontend bằng PowerShell (KI-011) và khởi động lại backend sau khi build.
- Không tự commit khi chưa có xác nhận của người dùng trong phiên (ADR-032). Không đụng 11 ảnh chưa rõ nguồn gốc trong `docs/phase-008/evidence/`.
