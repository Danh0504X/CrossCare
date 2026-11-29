# Handoff · SESSION-011

Backend hiện hành dùng MongoDB/Mongoose. Chạy `npm run mongo:local`, `npm run demo:setup`, sau đó mở backend và frontend. Demo hiện tại đã nhập dữ liệu SQLite cũ, giữ các ID và thông tin đăng nhập. Chỉ chạy import vào database MongoDB trống. Chuyển Atlas bằng `MONGO_URL` ở backend và chuẩn bị dữ liệu ở database đích. [Runbook](../operations/DEPLOYMENT.md) · [SESSION-011](sessions/SESSION-011.md)

## Bàn giao nghiệp vụ từ SESSION-009

Phase 08-B đã hoàn tất, kiểm thử và commit tại `d94711b`, chờ người dùng nghiệm thu. Thứ tự còn lại: 08-C → 08-D → 08-E theo [Báo cáo Phase 08](../phase-008/PHASE_008_REPORT.md#tiến-độ-khắc-phục).

- Cơ sở dữ liệu legacy đã qua 08-B dùng câu trả lời theo mã biến và mã KPI mới. Nếu cần nhập tệp tạo trước 08-B, chuẩn hóa tệp riêng bằng checkpoint SQLite cũ trước khi nhập.
- Không viết câu chữ bảng hỏi chính thức. Khi có tài liệu, làm theo quy trình trong [ACADEMIC_ALIGNMENT](../phase-008/ACADEMIC_ALIGNMENT.md).
- 08-C: dùng service call trực tiếp, transaction ngắn, polling và query invalidation. Đề phòng tạo trùng cảnh báo, hồ sơ, khảo sát và thông báo.
- Build frontend bằng PowerShell (KI-011) và khởi động lại backend sau khi build.
- Không tự commit khi chưa có xác nhận của người dùng trong phiên (ADR-032). Không đụng 11 ảnh chưa rõ nguồn gốc trong `docs/phase-008/evidence/`.
