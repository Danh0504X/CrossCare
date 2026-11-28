# Báo cáo Phase 08 · Academic Alignment & Presentation Readiness

Phiên SESSION-008, ngày 29/11/2026, giờ Việt Nam. Phiên đầu của Phase 08 chỉ kiểm tra, đánh giá và lập kế hoạch khắc phục. Không thay đổi mã nguồn, schema hoặc dữ liệu của người dùng.

## Tóm tắt

- CrossCare tại HEAD `3104b6a` (mã nguồn trùng checkpoint phát hành `55f484b`) chạy đúng trên bản build production: hai portal, năm Role, sáu module, 12 cặp chức năng và 18 KPI.
- Sáu kịch bản nghiệp vụ đầu cuối đều đạt về chức năng (88 lời gọi, 0 kết quả ngoài mong đợi). Sao lưu khi đang chạy, reset bằng snapshot và khôi phục đều hoạt động.
- Khoảng trống chính: **bảng hỏi 25 biến là nội dung demo nhưng hiển thị như biến nghiên cứu** (P0), **người dùng nội bộ không nhận thông báo**, liên thông giữa module còn thủ công, RES chưa tải được ảnh bằng chứng, chưa có Reset Demo và chức năng Admin riêng (P1).
- Ma trận truy vết: 59 VERIFIED, 6 PARTIAL, 4 NOT_IMPLEMENTED, 1 BLOCKED. Chi tiết tại [REQUIREMENTS_TRACEABILITY](REQUIREMENTS_TRACEABILITY.md).

## Kết quả kiểm tra

| Check                                   | Kết quả | Ghi chú                                                                                                |
| --------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `git status`, `git log`                 | PASSED  | Nhánh `main`, chỉ có `docs/phase-008/` chưa track trước phiên                                          |
| Prisma generate                         | PASSED  |                                                                                                        |
| `npm run build`                         | PASSED  | Build lại frontend bằng PowerShell; xem ghi chú bên dưới                                               |
| `npm run typecheck`, `npm run lint`     | PASSED  |                                                                                                        |
| `npm test` (Jest)                       | PASSED  | 15/15                                                                                                  |
| `npm run test:release`                  | PASSED  | Lần chạy đầu FAILED do bản build tạo trong Git Bash; lần chạy lại sau khi build bằng PowerShell PASSED |
| Duyệt UI năm Role, desktop và mobile    | PASSED  | 86 lượt, 0 tràn ngang, 0 lỗi console ([UI_UX_AUDIT](UI_UX_AUDIT.md))                                   |
| Sáu kịch bản nghiệp vụ                  | PASSED  | Có khoảng trống liên thông ([BUSINESS_VALIDATION](BUSINESS_VALIDATION.md))                             |
| Sao lưu, reset bằng snapshot, khôi phục | PASSED  | [recovery.json](evidence/session-008/recovery.json)                                                    |
| Giao diện khi backend ngừng và chạy lại | PASSED  | Hiển thị lỗi, phục hồi sau Thử lại hoặc tải lại (ISS-20)                                               |
| Triển khai máy chủ bên ngoài            | NOT_RUN | Chưa có hạ tầng (BLOCKED từ Phase 7)                                                                   |
| `prettier --check` tài liệu Phase 08    | PASSED  | Chạy trên các tệp tài liệu mới                                                                         |

Ghi chú về lần `test:release` đầu tiên: khi build trong Git Bash, MSYS chuyển `VITE_API_URL=/api` thành `C:/Program Files/Git/api`, trình duyệt không gọi được API và bước đăng nhập hết thời gian chờ. Đây là lỗi môi trường chạy lệnh, không phải lỗi mã nguồn. Runbook Phase 7 dùng PowerShell nên không bị ảnh hưởng; [DEMO_RUNBOOK](DEMO_RUNBOOK.md) ghi rõ cảnh báo này. Backend cũng giữ trang chính trong bộ nhớ, nên cần khởi động lại sau mỗi lần build frontend (ISS-10).

## Danh sách vấn đề

**P0** chặn nghiệm thu hoặc gây hiểu sai khi bảo vệ. **P1** ảnh hưởng rõ đến yêu cầu hoặc trình diễn. **P2** cải thiện chất lượng.

| ID     | Mức | Nhóm         | Vấn đề                                                                                                                          | Nguồn            |
| ------ | --- | ------------ | ------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| ISS-01 | P0  | Học thuật    | 25 biến quan sát dùng câu chữ demo, hiển thị như biến nghiên cứu, không có nhãn demo; SEC3, TIM3, TA3 phụ thuộc vị trí câu      | UI, CODE, KI-007 |
| ISS-02 | P1  | Thông báo    | Chỉ khách hàng nhận thông báo. Bốn Role nội bộ có 0 thông báo trong cả sáu kịch bản                                             | S1–S6, UI        |
| ISS-03 | P1  | RES          | Bằng chứng chỉ là văn bản có nhãn, chưa tải được ảnh                                                                            | CODE, S3         |
| ISS-04 | P1  | Demo         | Không có Reset Demo trong ứng dụng; seed không đưa dữ liệu về ban đầu; `CC-1003`, `CC-1002` chỉ dùng được một lần mỗi lần reset | RC, S2, S3       |
| ISS-05 | P1  | Role         | Admin có quyền giống Manager, chưa có quản lý tài khoản, kích hoạt/vô hiệu hóa, reset demo hay cấu hình riêng                   | UI, CODE         |
| ISS-06 | P1  | Liên thông   | TIM nguy cơ trễ không gợi ý cảnh báo RES; báo sai hàng không mở hồ sơ RES; SEC và ETA đổi trạng thái không báo khách            | S1, S3, S4       |
| ISS-07 | P1  | UI           | Tổng quan Business chưa có chỉ số chất lượng                                                                                    | UI               |
| ISS-08 | P1  | Học thuật/UI | Mã biến quan sát trùng mã KPI                                                                                                   | UI               |
| ISS-09 | P1  | CRUD         | Không tạo, sửa, xóa đơn, sản phẩm, nhà bán, tài khoản qua UI/API; cần đối chiếu đặc tả gốc                                      | CODE             |
| ISS-10 | P2  | Vận hành     | Build trong Git Bash làm hỏng API URL; cần khởi động lại backend sau khi build                                                  | Phiên này        |
| ISS-11 | P2  | Dữ liệu demo | Đơn đã giao trong seed không có mốc hành trình và chưa kiểm chứng, trái với quy tắc REL → TIM                                   | UI               |
| ISS-12 | P2  | TIM          | Cho phép giao đơn chưa có ETA; đơn đó bị loại khỏi TIM1 mà không có cảnh báo                                                    | S2               |
| ISS-13 | P2  | UI KPI       | Cột công thức bị cắt; biểu đồ trộn chỉ số cao-tốt và thấp-tốt; "Chưa đạt" thiếu màu cảnh báo                                    | UI               |
| ISS-14 | P2  | UI           | Ô ngày theo ngôn ngữ trình duyệt                                                                                                | UI               |
| ISS-15 | P2  | UI           | Trang TIM/REL dài, thiếu lọc; điều hướng mobile cuộn ngang                                                                      | UI               |
| ISS-16 | P2  | UI           | Thiếu xác nhận thao tác không hoàn tác và phản hồi thành công của nút một bước                                                  | CODE             |
| ISS-17 | P2  | UI           | Lỗi kiểm tra dạng danh sách hiển thị thông điệp chung                                                                           | CODE             |
| ISS-18 | P2  | A11y         | Trang 404 trong portal lồng hai thẻ `main`                                                                                      | UI               |
| ISS-19 | P2  | UI           | Tên tài khoản demo trùng nhãn vai trò                                                                                           | UI               |
| ISS-20 | P2  | UI           | Mất kết nối thay toàn bộ nội dung; thử lại theo từng khối                                                                       | RC               |
| ISS-21 | P2  | UI           | Lịch sử khảo sát sau hỗ trợ thiếu tên hồ sơ; thiếu lối tắt từ hồ sơ hoàn tất sang khảo sát                                      | UI               |
| ISS-22 | P2  | Học thuật    | Phương án phục hồi chỉ có Đổi trả, Gửi bổ sung, Hoàn tiền                                                                       | S1               |
| ISS-23 | P2  | Thuật ngữ    | CSAT, CES, ETA, SKU, mã module chưa có chú thích trên Business Portal                                                           | UI               |
| ISS-24 | P2  | UI           | Kiểu nút "Đóng khảo sát" khác các trang còn lại                                                                                 | UI               |
| ISS-25 | P2  | UI           | Thiếu favicon; trình duyệt ghi lỗi 404 `/favicon.ico` trên console                                                              | SESSION-009      |

Không phát hiện lỗi chặn vận hành, lỗi phân quyền hoặc lỗi tính KPI trong phạm vi đã kiểm tra.

## Tiến độ khắc phục

Người dùng đã duyệt kế hoạch khắc phục với năm quyết định (bảng hỏi, Admin và CRUD, thông báo nội bộ, ảnh bằng chứng RES, Business Dashboard) và nâng liên thông tự động giữa module lên P0. Thứ tự thực hiện: 08-B → 08-C → 08-D → 08-E.

| Bước | Phạm vi                                                                                                                   | Trạng thái               | Phiên       |
| ---- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ----------- |
| 08-A | Đánh giá, truy vết, kịch bản, runbook                                                                                     | Hoàn tất                 | SESSION-008 |
| 08-B | Nhãn bảng hỏi minh họa, phiên bản bảng hỏi, mã KPI `KPI_…`, KPI đọc theo mã biến, migration dữ liệu cũ, rà soát công thức | Hoàn tất, chờ nghiệm thu | SESSION-009 |
| 08-C | Sáu workflow liên thông, thông báo nội bộ, ảnh bằng chứng RES, tách quyền Admin/Manager, CRUD dữ liệu nền                 | Chưa bắt đầu             | —           |
| 08-D | Business Dashboard theo Role, Notification Center, chuẩn hóa UI                                                           | Chưa bắt đầu             | —           |
| 08-E | Reset Demo có kiểm soát, chạy lại kịch bản, kiểm thử toàn bộ, cập nhật tài liệu                                           | Chưa bắt đầu             | —           |

| Vấn đề | Trạng thái sau 08-B                                                                                                                           |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| ISS-01 | Đã xử lý theo Decision 01: gắn nhãn, phiên bản hóa, KPI không theo vị trí. Thay câu chữ chính thức khi người dùng cung cấp (BACKLOG ACAD-01). |
| ISS-08 | Đã xử lý: KPI dùng mã `KPI_<module><số>`, mã biến giữ RES1…TA5.                                                                               |
| ISS-06 | Nâng lên P0 theo quyết định của người dùng; thực hiện ở 08-C.                                                                                 |

## Kế hoạch khắc phục đề xuất

Các bước dưới đây chưa được thực hiện. Mỗi bước giữ stack hiện tại, chỉ dùng migration cộng thêm nếu cần, và chờ người dùng duyệt phạm vi.

| Bước       | Nội dung                                                                                                                                                                  | Vấn đề                                 | Điều kiện                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------- |
| 08-B       | Đối chiếu học thuật: thay bảng hỏi theo phiên bản mới hoặc thêm nhãn "minh họa"; đổi ký hiệu biến; cập nhật ánh xạ SEC3/TIM3/TA3 và mô tả KPI                             | ISS-01, ISS-08, ISS-22                 | Người dùng cung cấp bảng hỏi hoặc chọn phương án nhãn          |
| 08-C       | Sẵn sàng trình diễn: lệnh reset demo từ snapshot; làm nhất quán dữ liệu demo; thông báo nội bộ cho sự kiện chính; gợi ý mở hồ sơ RES khi có nguy cơ trễ hoặc báo sai hàng | ISS-02, ISS-04, ISS-06, ISS-11, ISS-12 | Duyệt phạm vi; thông báo nội bộ có thể cần migration cộng thêm |
| 08-D       | Ảnh bằng chứng RES theo phương án tại BACKLOG RES-02                                                                                                                      | ISS-03                                 | Duyệt phạm vi                                                  |
| 08-E       | Hoàn thiện UI sau khi người dùng duyệt phương án giao diện: chỉ số ở trang tổng quan, KPI, trang dài, xác nhận thao tác, thông điệp lỗi, a11y, thuật ngữ                  | ISS-07, ISS-13–ISS-21, ISS-23, ISS-24  | Duyệt bản phác giao diện trước khi sửa                         |
| Quyết định | Vai trò Admin và CRUD dữ liệu nền: giữ nguyên và ghi giới hạn, hoặc bổ sung tối thiểu                                                                                     | ISS-05, ISS-09                         | Đối chiếu đặc tả gốc                                           |

Thứ tự đề xuất: 08-B và 08-C trước vì ảnh hưởng trực tiếp đến buổi bảo vệ; 08-D và 08-E sau.

## Câu hỏi cần người dùng trả lời

1. Có bảng hỏi chính thức của khóa luận chưa? Nếu chưa, có đồng ý thêm nhãn "Bảng hỏi minh họa" trên giao diện không?
2. Đặc tả gốc có yêu cầu Admin quản lý tài khoản và CRUD dữ liệu nền (đơn, sản phẩm, nhà bán) không?
3. Thông báo cho nhân viên nội bộ và ảnh bằng chứng RES có thuộc phạm vi cần hoàn thiện trước bảo vệ không?
4. Có duyệt việc thiết kế lại trang tổng quan Business để hiển thị chỉ số chính không?

## Tài liệu Phase 08

[REQUIREMENTS_TRACEABILITY](REQUIREMENTS_TRACEABILITY.md) · [UI_UX_AUDIT](UI_UX_AUDIT.md) · [BUSINESS_VALIDATION](BUSINESS_VALIDATION.md) · [ACADEMIC_ALIGNMENT](ACADEMIC_ALIGNMENT.md) · [DEMO_RUNBOOK](DEMO_RUNBOOK.md) · [Nhật ký phiên](../project-memory/sessions/SESSION-008.md)
