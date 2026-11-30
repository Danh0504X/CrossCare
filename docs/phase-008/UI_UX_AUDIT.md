# Rà soát UI/UX · Phase 08

Ngày kiểm tra 29/11/2026. Ứng dụng chạy bản build production cùng origin trên `127.0.0.1`, dữ liệu demo mới. Trình duyệt Microsoft Edge 158 qua Playwright, hai khung nhìn: desktop 1366 × 860 px và mobile 390 × 844 px. Phiên này chỉ ghi nhận vấn đề; chưa chỉnh sửa giao diện. Mọi đề xuất thay đổi bố cục cần người dùng duyệt trước.

## Phạm vi đã duyệt

| Role      | Trang đã mở (mỗi khung nhìn)                                            | Số trang |
| --------- | ----------------------------------------------------------------------- | -------- |
| Admin     | Tổng quan, Đơn hàng, Báo cáo KPI, RES, REL, SEC, TIM, TA, CS, Thông báo | 10       |
| Manager   | Như Admin                                                               | 10       |
| Support   | Tổng quan, Đơn hàng, RES, REL, TIM, CS, Thông báo                       | 7        |
| Logistics | Tổng quan, Đơn hàng, TIM, Thông báo                                     | 4        |
| Customer  | Tổng quan, Đơn hàng, RES, REL, SEC, TIM, TA, CS, Thông báo              | 9        |

Tổng 80 trang/hộp thoại theo Role và khung nhìn, cộng 5 lượt kiểm tra guard và 1 lượt đăng nhập sai. Log đo tự động: [ui-tour.json](evidence/session-008/ui-tour.json). Phiên này không lưu đủ 86 ảnh vào repository; các ảnh đại diện nằm trong [evidence/session-008](evidence/session-008/).

## Kết quả đo tự động

| Tiêu chí                             | Kết quả                                                       |
| ------------------------------------ | ------------------------------------------------------------- |
| Tràn ngang trang ở 390 px và 1366 px | 0 trang                                                       |
| Lỗi console hoặc lỗi JavaScript      | 0                                                             |
| Mã enum tiếng Anh lộ ra giao diện    | 0 (các trạng thái đều có nhãn tiếng Việt)                     |
| Mỗi trang có một tiêu đề H1          | Đạt; riêng trang 404 trong portal có hai thẻ `main` lồng nhau |
| Đăng nhập sai                        | Thông báo "Thông tin đăng nhập không hợp lệ"                  |
| Guard: Logistics mở KPI, SEC, TA     | Hiển thị "Không có quyền truy cập", không gọi được API        |
| Guard: Logistics mở `/customer`      | Chuyển về `/business`                                         |

## Điểm đạt

- Hai portal có bố cục rõ: Business dùng sidebar có mã module, Customer dùng thanh điều hướng ngang và ưu tiên mobile.
- Nhãn trạng thái, phương thức giao nhận, loại phương án và mức rủi ro đều bằng tiếng Việt; tiền tệ và ngày theo định dạng Việt Nam.
- Trạng thái Loading, Empty và Error có thành phần chung, có nút "Thử lại" ([State.tsx](../../frontend/src/components/State.tsx)). Ảnh trạng thái lỗi: [recovery-backend-down-poll.png](evidence/session-008/recovery-backend-down-poll.png).
- Form có nhãn, giới hạn độ dài và trạng thái "Đang lưu…"; lỗi nghiệp vụ từ server hiển thị bằng tiếng Việt cạnh form.
- Dữ liệu tự làm mới sau thao tác và mỗi 15 giây, hai portal thấy thay đổi của nhau mà không cần tải lại.

## Danh sách vấn đề

Mức độ: **P0** chặn nghiệm thu hoặc gây hiểu sai khi bảo vệ; **P1** ảnh hưởng rõ đến trình diễn hoặc yêu cầu; **P2** cải thiện chất lượng.

| ID     | Mức | Trang                                             | Vấn đề                                                                                                                                                             | Bằng chứng                                                                                                                                       | Đề xuất (chờ duyệt)                                                                   |
| ------ | --- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| ISS-01 | P0  | `/business/cs`                                    | Bảng "25 biến quan sát" hiển thị câu chữ demo như biến nghiên cứu, không có nhãn demo                                                                              | [desktop-manager-cs.png](evidence/session-008/desktop-manager-cs.png)                                                                            | Thay bằng bảng hỏi chính thức hoặc ghi rõ "Bảng hỏi minh họa"                         |
| ISS-02 | P1  | Nút Thông báo, Business                           | Bốn Role nội bộ luôn thấy "Chưa có thông báo"; mô tả hộp thoại "Cập nhật dịch vụ cho các đơn hàng của bạn" dành cho khách                                          | [desktop-manager-notifications.png](evidence/session-008/desktop-manager-notifications.png)                                                      | Thêm thông báo nội bộ hoặc ẩn nút với Role chưa dùng                                  |
| ISS-07 | P1  | `/business`                                       | Tiêu đề "Tổng quan chất lượng dịch vụ" nhưng nội dung chỉ là danh sách đơn và lối tắt module; Admin và Manager không thấy chỉ số chất lượng ở trang đầu            | [desktop-manager-overview.png](evidence/session-008/desktop-manager-overview.png)                                                                | Thêm hàng thẻ KPI chính và việc cần xử lý, dùng lại API KPI                           |
| ISS-08 | P1  | `/business/cs`, `/business/kpi`                   | Mã biến quan sát RES1…TA5 trùng mã KPI RES1…CS3 nhưng khác nghĩa                                                                                                   | So sánh hai ảnh CS và KPI                                                                                                                        | Đổi tiền tố biến quan sát theo ký hiệu trong khóa luận                                |
| ISS-13 | P2  | `/business/kpi`                                   | Cột "Công thức" bị cắt, phải cuộn ngang trong bảng; biểu đồ đặt chỉ số "càng thấp càng tốt" (REL2) cạnh chỉ số "càng cao càng tốt"; "Chưa đạt" dùng màu trung tính | [desktop-manager-kpi.png](evidence/session-008/desktop-manager-kpi.png)                                                                          | Cho công thức xuống dòng hoặc mở chi tiết; tách hai nhóm biểu đồ; màu cảnh báo rõ hơn |
| ISS-14 | P2  | Ô chọn ngày (KPI, TIM)                            | Định dạng theo ngôn ngữ trình duyệt; Edge tiếng Anh hiển thị `mm/dd/yyyy`                                                                                          | [desktop-manager-tim.png](evidence/session-008/desktop-manager-tim.png)                                                                          | Đặt Edge tiếng Việt khi trình diễn (đã ghi trong runbook)                             |
| ISS-15 | P2  | `/business/tim`, `/customer/rel`, `/customer/tim` | Mỗi đơn kèm toàn bộ form, trang dài 2.500–3.400 px; không có lọc hoặc tìm theo mã đơn; thanh điều hướng mobile phải cuộn ngang mới thấy module sau                 | [desktop-manager-tim.png](evidence/session-008/desktop-manager-tim.png), [mobile-customer-tim.png](evidence/session-008/mobile-customer-tim.png) | Thu gọn form theo đơn, thêm lọc trạng thái                                            |
| ISS-16 | P2  | Các nút duyệt, hoàn tất, công bố                  | Không có hộp xác nhận cho thao tác không hoàn tác được; nút một bước không hiển thị "Đã lưu"                                                                       | CODE `operations.tsx`                                                                                                                            | Thêm xác nhận cho thao tác cuối và thông báo thành công                               |
| ISS-17 | P2  | Mọi form                                          | Lỗi kiểm tra dữ liệu dạng danh sách từ server được thay bằng "Yêu cầu không thành công"                                                                            | CODE `services/api.ts`                                                                                                                           | Gộp thông điệp, dịch các lỗi thường gặp                                               |
| ISS-18 | P2  | Trang không tồn tại trong portal                  | Hai thẻ `main` lồng nhau                                                                                                                                           | [guard-logistics-business-unknown.png](evidence/session-008/guard-logistics-business-unknown.png)                                                | Dùng phần tử khác cho trang 404 trong layout                                          |
| ISS-19 | P2  | Header                                            | Tên tài khoản trùng nhãn vai trò, ví dụ "Đối tác vận chuyển / Đối tác vận chuyển"                                                                                  | [desktop-logistics-tim.png](evidence/session-008/desktop-logistics-tim.png)                                                                      | Đổi tên hiển thị trong seed demo                                                      |
| ISS-20 | P2  | Các trang module                                  | Khi backend ngừng, nội dung đã tải bị thay bằng thẻ lỗi; sau khi chạy lại, mỗi khối cần bấm "Thử lại" riêng                                                        | [recovery-backend-down-poll.png](evidence/session-008/recovery-backend-down-poll.png), [recovery.json](evidence/session-008/recovery.json)       | Giữ dữ liệu cũ kèm cảnh báo; nút thử lại chung                                        |
| ISS-21 | P2  | `/customer/cs`, `/customer/res`                   | Lịch sử "Sau hỗ trợ" không ghi tên hồ sơ; hồ sơ đã hoàn tất không có lối tắt sang khảo sát                                                                         | [scenario-s6-customer-cs.png](evidence/session-008/scenario-s6-customer-cs.png)                                                                  | Hiển thị tiêu đề hồ sơ, thêm liên kết khảo sát                                        |
| ISS-23 | P2  | Business Portal                                   | Thuật ngữ CSAT, CES, ETA, SKU và mã module chưa có giải thích cho người không chuyên IT                                                                            | [desktop-manager-kpi.png](evidence/session-008/desktop-manager-kpi.png)                                                                          | Thêm chú thích ngắn hoặc bảng thuật ngữ; runbook đã có bảng thuật ngữ                 |
| ISS-24 | P2  | `/business/cs`                                    | Ba nút "Đóng khảo sát" giãn toàn chiều rộng, khác kiểu nút ở các trang khác                                                                                        | [desktop-manager-cs.png](evidence/session-008/desktop-manager-cs.png)                                                                            | Thống nhất kiểu nút                                                                   |

## Rà soát theo hạng mục

| Hạng mục              | Nhận xét                                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Navigation            | Rõ theo Role. Logistics chỉ thấy TIM, Support không thấy SEC/TA/KPI. Mobile Customer cần cuộn ngang thanh điều hướng (ISS-15). |
| Layout                | Nhất quán: tiêu đề trang, thẻ trắng, khoảng cách đều. Trang dài ở TIM/REL (ISS-15).                                            |
| Dashboard             | Trang tổng quan Business chưa có chỉ số (ISS-07). Báo cáo KPI đầy đủ nhưng dày đặc (ISS-13).                                   |
| Typography            | Một họ chữ, phân cấp H1/H2/H3 rõ. Chữ phụ màu xám nhạt ở kích thước nhỏ, cần kiểm tra trên máy chiếu.                          |
| Bảng dữ liệu          | Bảng đơn hàng và KPI có tiêu đề cột, cuộn ngang trong khung khi hẹp. Không có sắp xếp hoặc lọc trong bảng.                     |
| Form                  | Có nhãn và kiểm tra bắt buộc. Nhiều form đặt cạnh nhau trong một thẻ đơn hàng gây rối khi trình diễn.                          |
| Dialog                | Chỉ có hộp thoại Thông báo; có tiêu đề, mô tả và nút Đóng.                                                                     |
| Loading, Error, Empty | Có đủ ba trạng thái và nút Thử lại; nội dung lỗi bằng tiếng Việt.                                                              |
| Responsive            | Không tràn ngang ở 390 px trên mọi trang. Header Customer xuống hai dòng.                                                      |
| Nhất quán             | Nhãn và màu trạng thái thống nhất; kiểu nút "Đóng khảo sát" khác biệt (ISS-24).                                                |
| Nút không phản hồi    | Không phát hiện nút không hoạt động. Nút thao tác một bước thiếu phản hồi thành công (ISS-16).                                 |
| Thuật ngữ             | Customer Portal dùng tiếng Việt thông dụng. Business còn thuật ngữ chuyên ngành (ISS-23).                                      |

## Ảnh tham chiếu theo Role

| Role      | Desktop                                                                             | Mobile                                                                  |
| --------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Admin     | [desktop-admin-overview.png](evidence/session-008/desktop-admin-overview.png)       | —                                                                       |
| Manager   | [desktop-manager-kpi.png](evidence/session-008/desktop-manager-kpi.png)             | [mobile-manager-kpi.png](evidence/session-008/mobile-manager-kpi.png)   |
| Support   | [desktop-support-res.png](evidence/session-008/desktop-support-res.png)             | —                                                                       |
| Logistics | [desktop-logistics-tim.png](evidence/session-008/desktop-logistics-tim.png)         | —                                                                       |
| Customer  | [desktop-customer-overview.png](evidence/session-008/desktop-customer-overview.png) | [mobile-customer-rel.png](evidence/session-008/mobile-customer-rel.png) |

Thư mục `docs/phase-008/evidence/` còn 11 ảnh có sẵn trước phiên này (ngày 29/11/2026, 01:33). Các ảnh đó được giữ nguyên và không dùng làm bằng chứng của báo cáo vì không xác định được dữ liệu và phiên chụp.

## Tiến độ khắc phục · UX-01 vòng 1 (SESSION-031)

Người dùng yêu cầu tạm dừng phát triển sâu KPI và bắt đầu cải thiện UX/UI toàn hệ thống. Ảnh trước/sau được chụp bằng `npm run ui:capture` (năm vai trò × desktop 1366 px và mobile 390 px, database demo mới). Ảnh đại diện: [session-031](evidence/session-031/).

| ID | Trạng thái | Thay đổi |
| --- | --- | --- |
| ISS-07 | FIXED | Tổng quan theo vai trò: thẻ "việc cần xử lý" (Manager: phân công, duyệt phương án, cảnh báo trễ, điều chỉnh đơn, đổi phương thức, góp ý; Support; Logistics; Customer: phương án chờ chọn, xác nhận nhận hàng, khảo sát chờ đánh giá; Admin: hàng giám sát) và khối chỉ tiêu chất lượng cho Admin/Manager liệt kê KPI chưa đạt. Dùng API sẵn có. |
| ISS-13 | FIXED | Công thức thu gọn dưới tên chỉ số, bảng không còn bị cắt; biểu đồ chỉ gồm tỷ lệ "càng cao càng tốt"; "Chưa đạt" dùng tông cảnh báo. |
| ISS-15 | PARTIAL | Bộ lọc mã đơn/trạng thái cho TIM, REL, RES; thẻ đơn đã giao ẩn mục điều phối trống. Form vẫn hiển thị trực tiếp trong thẻ đơn đang xử lý. |
| ISS-16 | PARTIAL | Nút thao tác một bước hiển thị "Đã lưu". Chưa có hộp xác nhận cho thao tác không hoàn tác. |
| ISS-17 | FIXED | Lỗi kiểm tra dữ liệu dạng danh sách và lỗi 401/403/413/5xx có thông điệp tiếng Việt. |
| ISS-18 | FIXED | Trang 404 trong portal không còn lồng thẻ `main`. |
| ISS-19 | FIXED | Header chỉ hiện nhãn vai trò khi khác tên tài khoản; có avatar chữ cái đầu; mobile chỉ giữ avatar (tên vẫn có cho trình đọc màn hình). |
| ISS-24 | FIXED | Nút một bước không còn giãn toàn chiều rộng. |
| Khác | FIXED | Tiêu đề portal tiếng Việt ("Cổng nghiệp vụ", "Cổng khách hàng"); sidebar chia nhóm Chung/Nghiệp vụ/Quản trị; mọi trang có tiêu đề kèm mô tả mục đích; thẻ module có mô tả và cả thẻ là liên kết; header mobile một dòng. |
| ISS-02, ISS-14, ISS-20, ISS-21, ISS-23 | OPEN | Mô tả thông báo theo vai trò, định dạng ô ngày theo ngôn ngữ trình duyệt, giữ dữ liệu cũ khi mất kết nối, lịch sử khảo sát theo hồ sơ, giải thích thuật ngữ. |
