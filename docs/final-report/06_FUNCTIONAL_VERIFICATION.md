# Kiểm chứng chức năng trên checkpoint 570e6e8

Local Windows, Node v24.12.0, Edge/Playwright, bản build production cùng origin, MongoDB replica set loopback. Mỗi bộ chạy trên fixture riêng. Các mã V dưới đây là nhóm kiểm chứng, không phải số test độc lập. Release là một kịch bản tự động liên tục, dùng giao diện và API để tạo điều kiện.

| Test ID | Chức năng / vai trò | Điều kiện và thao tác | Mong đợi | Thực tế | Trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- | --- | --- |
| V01 | Hai cổng, năm vai trò | Chọn từng tài khoản fixture trên Edge và đăng nhập | Vào cổng đúng vai trò | Các bước xác nhận đạt; khách sang đường dẫn doanh nghiệp bị chuyển về cổng khách | VERIFIED | Release, Capture |
| V02 | Đơn và quyền | Sáu người dùng truy vấn đơn, kiểm tra owner/assignment và tài khoản vô hiệu | Chỉ đọc đơn được cấp, token cũ bị chặn | Assert đạt | VERIFIED | Jest core-data |
| V03 | WF-01 · giao trễ | Đổi ETA CC-1001 bằng API, Quản lý mở thông báo và tạo hồ sơ từ cảnh báo bằng Edge; test gọi đồng thời | Cảnh báo đúng người, một hồ sơ | Assert đạt; nhánh phục hồi/khảo sát kiểm tra trên hồ sơ khác | VERIFIED từng đoạn | Release, Jest |
| V04 | WF-02 · sai đóng gói | Ghi BOTTLE số lượng 2 cho CC-1003; mở cảnh báo; test điều chỉnh, kiểm chứng lại và bàn giao | Sai khác tạo cảnh báo và chặn mốc không hợp lệ | Assert đạt; nhánh đầy đủ qua Jest, một phần qua Edge | VERIFIED | Release, Jest |
| V05 | WF-03 · báo nhận sai | Khách gửi báo cáo CC-1001; thêm ảnh; CSKH xác minh; thử quyền, gửi lặp và tệp lỗi | Kết luận đúng hồ sơ, chỉ người có quyền thấy ảnh, không tạo trùng | Assert đạt; release dùng API để đề xuất, duyệt, chọn và hoàn tất trên cùng hồ sơ | VERIFIED qua UI và API kết hợp | Release, Jest |
| V06 | WF-04 · điều phối | Khách yêu cầu, Logistics được giao xét; kiểm tra mốc, mã đơn và bộ lọc | Đúng người xử lý, hiển thị kết quả | Assert vận hành đạt qua Jest; bộ lọc và phạm vi điều hướng đạt Edge | VERIFIED | Jest, Release |
| V07 | WF-05 · riêng tư | Đổi đồng ý theo phiên bản, báo sự cố, Quản lý mở thông báo; thử khách khác | Đúng phiên bản, người nhận và phạm vi | Assert đạt; Edge xác nhận mở đúng hồ sơ | VERIFIED | Jest, Release |
| V08 | WF-06 · hình ảnh | Dựng bản nháp, ảnh đạt/sai kích thước, duyệt, góp ý theo phiên bản; khách mở ảnh mobile | Nháp ẩn, ảnh hợp lệ đọc được, góp ý theo bản | Assert đạt; Edge xác nhận ảnh công bố rộng 640 px và không tràn trang | VERIFIED | Jest, Release |
| V09 | WF-07 · khảo sát | Tạo mốc giao, gửi đánh giá; hoàn tất ticket đủ điều kiện, khảo sát hỗ trợ điểm thấp; CSKH phân loại và tạo nhiệm vụ | Đúng ngữ cảnh, một phản hồi, cải thiện có trạng thái | Assert đạt; hoàn tất nhiệm vụ và đọc lại sau restart | VERIFIED | Edge, Jest |
| V10 | WF-08 · quản trị | Tạo/tìm/vô hiệu hóa tài khoản, hủy xác nhận, nhập ngày sai/đúng, tạo đơn; thử quyền Admin/Quản lý | Đúng quyền và dữ liệu còn lại sau restart | Assert đạt; xóa tài khoản qua Jest; reset mới chưa chạy | VERIFIED phần quản trị tài khoản và đơn | Edge, Jest |
| V11 | Lỗi tải và gửi lặp | Chặn tải TIM rồi thử lại; mô phỏng lỗi ghi và xác nhận | Dữ liệu cũ còn khi làm mới lỗi; phản hồi rõ | Assert đạt | VERIFIED | Release |
| V12 | KPI | Mở báo cáo, thử mẫu thiếu/kỳ/nhóm quyền và sửa ngưỡng | Đủ 18 chỉ tiêu; chỉ Admin ghi ngưỡng | Assert đạt; fixture showcase đủ mẫu trong kỳ mặc định | VERIFIED kỹ thuật | Edge, Jest |
| V13 | Snapshot và Reset | Chưa chạy thao tác khôi phục phiên này; mở phần Reset khi thiếu cấu hình | Giao diện nêu điều kiện | Edge xác nhận thông báo thiếu cấu hình | IMPLEMENTED phần phục hồi | Release, mã |
| V14 | Hosted | Chưa có URL bản hiện hành và quyền kiểm tra fixture | Có thể kiểm tra entrypoint, phiên, DB và quy trình | Chưa truy cập bản hosted | BLOCKED | [Triển khai](09_DEPLOYMENT_STATUS.md) |
| V15 | Đăng xuất Admin | Bấm Đăng xuất rồi mở lại đường dẫn Business | Về đăng nhập và bị yêu cầu đăng nhập khi mở lại | Assert đạt | VERIFIED | Edge bổ sung |
| V16 | Desktop/mobile | Capture từ fixture với màn hình 1440×860 và 390×844 | Chụp được các màn hình theo vai trò | 92 ảnh UI Capture. Các trạng thái sau thao tác có trong chỉ mục bổ sung. | VERIFIED cho các trang có ảnh | Capture |

## Kết quả lệnh

| Lệnh | Kết quả |
| --- | --- |
| Build production | PASSED sau khi chạy với quyền thực thi esbuild. Lượt sandbox đầu lỗi spawn EPERM. |
| Typecheck / ESLint | PASSED cả hai |
| Prettier code | PASSED cho frontend/src, backend/src và scripts |
| Jest / integration | PASSED 2/2 suite, 28/28 test, 0 fail, 0 skip |
| Release | PASSED, 1 lượt tích hợp Edge, không quy đổi số assert thành số test |
| UI Capture | Xem manifest và log liên quan trong [bằng chứng](evidence/EVIDENCE_INDEX.md) |
| Hosted | BLOCKED do thiếu URL |

[Mã kiểm tra Edge](../../scripts/verify-release.mjs) · [Jest](../../backend/test/core-data.test.cjs) · [Log tổng hợp](evidence/test-results/LOCAL_CHECKS.md)
