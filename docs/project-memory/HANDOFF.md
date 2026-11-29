# Handoff · SESSION-011

## Phase 08-C · SESSION-019

Đã triển khai TIM → RES. Tiếp theo là REL → RES cùng thông báo cho người phụ trách. Xem KPI-02 trước khi quyết định thời điểm ghi cam kết giao gốc và đổi công thức. [Nhật ký](sessions/SESSION-019.md) · [Phê duyệt](../requirements/PHASE_08C_APPROVAL.md)

## Phase 08-C · SESSION-018

Đã triển khai luồng TIM → CS và đánh dấu tất cả thông báo đã đọc. Tiếp tục các luồng LINK-07 còn lại và phân phối NOTI-02 theo quyền trước khi làm ảnh RES và quản trị. [Kế hoạch](../phase-008/IMPLEMENTATION_PLAN_08C.md) · [Nhật ký](sessions/SESSION-018.md)

Backend dùng MongoDB/Mongoose. Chạy `npm run mongo:local`, `npm run demo:setup`, sau đó mở backend và frontend. Chuyển Atlas bằng `MONGO_URL` ở backend và dùng seed hoặc bản sao MongoDB để chuẩn bị dữ liệu ở database đích. [Runbook](../operations/DEPLOYMENT.md) · [SESSION-012](sessions/SESSION-012.md)

## Bàn giao nghiệp vụ từ SESSION-009

Phase 08-B đã hoàn tất, kiểm thử và commit tại `d94711b`, chờ người dùng nghiệm thu. Thứ tự còn lại: 08-C → 08-D → 08-E theo [Báo cáo Phase 08](../phase-008/PHASE_008_REPORT.md#tiến-độ-khắc-phục).

- Không viết câu chữ bảng hỏi chính thức. Khi có tài liệu, làm theo quy trình trong [ACADEMIC_ALIGNMENT](../phase-008/ACADEMIC_ALIGNMENT.md).
- 08-C: dùng service call trực tiếp, transaction ngắn, polling và query invalidation. Đề phòng tạo trùng cảnh báo, hồ sơ, khảo sát và thông báo.
- Build frontend bằng PowerShell (KI-011) và khởi động lại backend sau khi build.
- Không tự commit khi chưa có xác nhận của người dùng trong phiên (ADR-032). Không đụng 11 ảnh chưa rõ nguồn gốc trong `docs/phase-008/evidence/`.
