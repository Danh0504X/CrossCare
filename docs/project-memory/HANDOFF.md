# Handoff · SESSION-011

## SESSION-045 · Nhạc nền và âm thanh thao tác

Review `bc30125`: bấm nút Nhạc nền ở header, và nghe tiếng thao tác từ lần bấm đầu tiên. Cần xác nhận nguồn gốc và giấy phép của nhạc 9.6 trước khi công bố rộng. [Nhật ký](sessions/SESSION-045.md)

## SESSION-044 · Academy V2

Review `97123f0` bằng `npm run dev -w frontend`. Kiểm thử lại bằng `node scripts/verify-academy.mjs` sau khi build bằng PowerShell.

Project Memory, `docs/final-report/` (SESSION-040 và phụ lục 11) cùng SESSION-043 vẫn ở working tree chờ review, chưa commit. Không chạy Prettier trên `frontend/src/academy/data/`; thư mục này đã có trong `.prettierignore`. [Nhật ký](sessions/SESSION-044.md)

Dùng [bộ hồ sơ nghiệm thu](../final-report/00_README.md) để review và diễn tập. Kịch bản chính cảnh báo CC-1001 → hồ sơ hỗ trợ trên fixture local. Xác nhận URL nếu dùng bản online. [SESSION-040](sessions/SESSION-040.md)

## SESSION-038 · Xóa tài khoản và tài khoản demo cố định

Atlas `crosscare_demo` đã có lại năm tài khoản demo và dữ liệu nền, nhưng chưa có dữ liệu trình diễn KPI. Nếu cần, chạy `npm run db:seed:demo -w backend` có chủ đích. Bản Vercel/Render cần deploy lại để có bảng tài khoản demo và API xóa tài khoản. Giao diện xóa tài khoản trong trang Tài khoản chưa có. [Nhật ký](sessions/SESSION-038.md)

## SESSION-037 · Đăng nhập demo hosted

Sau khi deploy mã mới, đồng bộ hash trên Atlas demo theo [runbook](../operations/DEPLOYMENT.md#đồng-bộ-tài-khoản-demo-trên-atlas). [Nhật ký](sessions/SESSION-037.md)

## Phase 08-E · SESSION-034

Admin có thể tạo bản demo riêng từ snapshot đã cấu hình. Việc kích hoạt bản demo vẫn do quản trị viên môi trường chọn qua `MONGO_URL`. Ô nhập ngày dùng định dạng Việt Nam. [Cấu hình Render/Vercel](../operations/DEPLOYMENT.md#tách-frontend-vercel-và-backend-render) · [Nhật ký](sessions/SESSION-034.md)

## Phase 08-E · SESSION-033

Người dùng nghiệm thu 08-D và xác nhận chuyển sang 08-E. Bắt đầu DEMO-03 bằng quy trình snapshot và tạo bản demo mới trên replica set local. Đổi URI của backend thủ công sau khi đối chiếu bản mới. [Hướng dẫn](../operations/DEPLOYMENT.md#reset-demo-local-từ-snapshot) · [Nhật ký](sessions/SESSION-033.md)

## Phase 08-D · SESSION-032

Review vòng 2 và bằng chứng trước khi nghiệm thu UX-01. Phân trang thông báo phía máy chủ tiếp tục lọc theo người nhận. Liên kết thông báo dùng bộ lọc hồ sơ trong module có sẵn. Phiên kiểm thử dùng database tạm riêng. [Nhật ký](sessions/SESSION-032.md) · [Bằng chứng](../phase-008/evidence/session-032/)

## Phase 08-D · SESSION-031

Người dùng tạm dừng phát triển sâu KPI (chỉ cần dùng được cho demo) và chuyển sang UX-01. Vòng 1 đã có Tổng quan theo vai trò, khung điều hướng/header mới, bộ lọc TIM/REL/RES, bảng KPI gọn và phản hồi thao tác. Dùng `npm run ui:capture` để chụp trước/sau. Tiếp theo trong UX-01: form trong thẻ đơn đang xử lý (ISS-15), hộp xác nhận (ISS-16), trung tâm thông báo, giữ dữ liệu khi mất kết nối (ISS-20), lịch sử khảo sát (ISS-21), thuật ngữ (ISS-23). Database demo cũ: chạy lại `npm run demo:setup` để điền trường KPI cho fixture. [Nhật ký](sessions/SESSION-031.md)

## Phase 08-C · SESSION-030

KPI-02 đã căn chỉnh 9 KPI vận hành theo định nghĩa §4 và đổi biến nguồn SEC03/TIM03/TA03; đơn có thêm cam kết giao ban đầu, tuyến, thời điểm phát hiện nguy cơ trễ và ticket có loại sự cố. Việc tiếp theo: người dùng duyệt quy tắc đo trong [đối chiếu KPI](../requirements/KPI_DEFINITION_ALIGNMENT.md#cần-người-dùng-quyết-định); sau đó chuyển 08-D (UX-01). Database demo cũ cần Reset Demo (DEMO-03) để RES01/TIM01/TIM02 có mẫu. [Nhật ký](sessions/SESSION-030.md)

## Phase 08-C · SESSION-029

ADMIN-01 đã hoàn tất: trang Dữ liệu nền cho Admin (bản ghi có lịch sử được lưu trữ thay vì xóa, CRUD không ghi trạng thái đơn) và tách quyền theo ADR-034 — Admin cấu hình và giám sát, Manager phê duyệt và xử lý. Kịch bản demo cần đăng nhập Admin cho mở/đóng khảo sát, công bố chính sách, phiên bản giao diện TA và ngưỡng KPI. Việc tiếp theo của 08-C/08-D là KPI-02: lập bảng đối chiếu và thêm cam kết giao ban đầu cho TIM01 trước khi đổi công thức. [Nhật ký](sessions/SESSION-029.md) · [Ma trận quyền](../phase-008/IMPLEMENTATION_PLAN_08C.md#tách-quyền-nghiệp-vụ-adminmanager)

## Tooling · SESSION-028

Đã thêm root `npm run dev` cho frontend, Vercel SPA fallback và hướng dẫn tách deploy. Backend local kết nối Atlas qua `MONGO_URL` có database path; `/api/health` trả `database: ok`. Render/Vercel thật chưa được deploy. [Nhật ký](sessions/SESSION-028.md)

## Phase 08-C · SESSION-027

Đã có quản lý tài khoản riêng cho Admin gồm tạo, tìm/lọc, sửa và vô hiệu hóa. Tiếp tục dữ liệu nền ADMIN-01 và rà quyền nghiệp vụ Admin/Manager. [Nhật ký](sessions/SESSION-027.md)

## Phase 08-C · SESSION-026

Ảnh bằng chứng đã có trong hội thoại RES với giới hạn kích thước, quyền truy cập và thông báo. Tiếp theo là ADMIN-01, tách quyền quản trị và CRUD dữ liệu nền. [Nhật ký](sessions/SESSION-026.md)

## Phase 08-C · SESSION-025

Đã hoàn thiện sự kiện thông báo nghiệp vụ và tổng số chưa đọc. Bước tiếp theo là RES-02. Khi tải ảnh bằng chứng vào ticket, dùng cùng chính sách người nhận và đường dẫn ticket. [Nhật ký](sessions/SESSION-025.md)

## Phase 08-C · SESSION-024

Đã triển khai CS → cải thiện. Tiếp theo rà từng sự kiện còn thiếu của NOTI-02, gồm quy tắc người nhận, điều hướng và số chưa đọc đầy đủ. [Nhật ký](sessions/SESSION-024.md)

## Phase 08-C · SESSION-023

Đã triển khai lời mời khảo sát RES → CS khi hoàn tất ticket hợp lệ. Bước tiếp theo là CS → cải thiện và thông báo nội bộ cho phản hồi tiêu cực. [Nhật ký](sessions/SESSION-023.md)

## Phase 08-C · SESSION-022

RES → REL ghi kết luận rõ ràng trên ticket liên kết và gửi thông báo theo quyền. Tiếp theo là RES → CS. Duy trì điều kiện hoàn tất ticket của RES khi bổ sung lời mời khảo sát sau hỗ trợ. [Nhật ký](sessions/SESSION-022.md)

## Phase 08-C · SESSION-021

REL → RES đã tạo và liên kết hồ sơ từ phản ánh nhận hàng, đồng thời có cảnh báo kiểm chứng trước vận chuyển. Tiếp theo triển khai RES → REL để ghi kết luận xác minh, giữ nguyên phạm vi và không coi việc đóng ticket là xác minh tự động. [Nhật ký](sessions/SESSION-021.md) · [Nguồn dữ liệu KPI](../requirements/KPI_DEFINITION_ALIGNMENT.md)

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
