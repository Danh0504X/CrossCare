# Quy trình và mô tả nghiệp vụ

| Quy trình | Phạm vi kiểm chứng hiện hành |
| --- | --- |
| WF-01 | Cảnh báo → hồ sơ VERIFIED qua API chuẩn bị và thao tác Edge. Phục hồi và khảo sát sau hỗ trợ VERIFIED trên hồ sơ nhận sai khác. |
| WF-02 | VERIFIED qua Jest cho điều kiện chặn và kiểm chứng lại, Edge xác nhận thông báo mở đúng đơn. |
| WF-03 | VERIFIED qua Edge cho báo cáo, ảnh và xác minh; thao tác phục hồi sau đó qua API trên cùng hồ sơ. |
| WF-04 | VERIFIED qua Jest cho yêu cầu và xử lý theo phân công; Edge kiểm tra phạm vi và lọc. |
| WF-05 | VERIFIED qua Jest cho phiên bản và quyền; Edge xác nhận đường từ thông báo đến hồ sơ. |
| WF-06 | VERIFIED qua Jest cho bản nháp, kỹ thuật và phiên bản; Edge đọc ảnh công bố ở cổng khách. |
| WF-07 | VERIFIED cho mời, gửi khảo sát và nhiệm vụ cải thiện trong ca kết hợp Edge và Jest. |
| WF-08 | VERIFIED cho quyền, quản lý tài khoản và tạo đơn. Reset/restore thực tế chưa chạy phiên này. |

## WF-01 · Nguy cơ giao trễ

**Phạm vi và điều kiện** TIM → RES → CS. Logistics có đơn được phân công và ETA; khách có ngày cần nhận nếu muốn minh họa ngưỡng.

**Diễn tiến và kết quả** Sửa ETA hoặc chờ lượt rà soát; hệ thống tạo cảnh báo và gửi thông báo theo phạm vi; Manager/CSKH chuyển thành một hồ sơ; đề xuất phương án, Manager duyệt; khách chọn; nhân viên hoàn tất; hệ thống mời khảo sát nếu mở.

**Ngoại lệ** Nếu ETA hợp lệ không tạo nguy cơ. Cảnh báo trùng dùng lại hồ sơ; phương án chưa duyệt không xuất hiện để chọn. Chi phí và hoàn tiền minh họa.

**Giá trị quản trị** Biết sớm rủi ro và theo dõi phục hồi đến đánh giá.

[Bằng chứng và phạm vi kiểm chứng](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ](diagrams/BUSINESS_WORKFLOWS.md#wf-01)

## WF-02 · Sai lệch trước khi giao

**Phạm vi và điều kiện** REL → RES → TIM. Manager/CSKH có đơn chờ gửi và biết dữ liệu đóng gói thực tế.

**Diễn tiến và kết quả** Đối chiếu SKU, biến thể, số lượng và nhận hàng; lưu sai lệch; hệ thống chặn bàn giao; nhân viên có thể mở hồ sơ từ cảnh báo, duyệt yêu cầu điều chỉnh nếu khách gửi; kiểm chứng lại; Logistics ghi nhận bàn giao.

**Ngoại lệ** Điều chỉnh không tự bỏ chặn. Cần lưu kiểm chứng đạt trước khi vận chuyển.

**Giá trị quản trị** Giảm lỗi trước khi chúng đến tay khách.

[Bằng chứng và phạm vi kiểm chứng](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ](diagrams/BUSINESS_WORKFLOWS.md#wf-02)

## WF-03 · Nhận sai hoặc thiếu hàng

**Phạm vi và điều kiện** REL → RES → REL. Khách có đơn đã giao trong phạm vi cá nhân.

**Diễn tiến và kết quả** Khách báo sai/thiếu; hệ thống tạo hoặc liên kết hồ sơ phù hợp; gửi ảnh trong hội thoại; nhân viên ghi kết luận; đề xuất phương án nếu cần, Manager duyệt; khách chọn; nhân viên hoàn tất; REL dùng kết luận và dữ liệu phục hồi đủ điều kiện.

**Ngoại lệ** Chờ xác minh chưa là lỗi đã xác nhận. Hồ sơ khác sự cố duy trì riêng; tệp sai định dạng bị từ chối.

**Giá trị quản trị** Gắn bằng chứng và chi phí xử lý với chính xác sự cố.

[Bằng chứng và phạm vi kiểm chứng](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ](diagrams/BUSINESS_WORKFLOWS.md#wf-03)

## WF-04 · Đổi phương thức giao nhận

**Phạm vi và điều kiện** TIM. Khách có đơn còn cho phép đổi và có phương thức khả dụng.

**Diễn tiến và kết quả** Khách nhập ngày cần nhận, so sánh thời gian và chi phí, gửi yêu cầu; Logistics được phân công hoặc Manager xem xét; chấp nhận cập nhật giao nhận và thông báo; từ chối giữ phương thức hiện tại.

**Ngoại lệ** Khi đơn đã qua trạng thái cho phép, yêu cầu có thể bị chặn. Cấu hình phương thức do Admin quản lý.

**Giá trị quản trị** Cân bằng nhu cầu nhận hàng và chi phí.

[Bằng chứng và phạm vi kiểm chứng](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ](diagrams/BUSINESS_WORKFLOWS.md#wf-04)

## WF-05 · Quyền riêng tư và sự cố

**Phạm vi và điều kiện** SEC. Khách đăng nhập; Admin đã công bố chính sách theo mục đích khi cần minh họa đồng ý.

**Diễn tiến và kết quả** Khách đọc chính sách và đổi lựa chọn theo phiên bản, hoặc gửi sự cố; Manager nhận thông báo, cập nhật xác minh và phản hồi; khách theo dõi hồ sơ của mình.

**Ngoại lệ** Khách khác không được xem báo cáo riêng. Không dùng kết quả để kết luận về an ninh mạng hạ tầng.

**Giá trị quản trị** Giải thích mục đích sử dụng dữ liệu và tạo đường xử lý sự cố.

[Bằng chứng và phạm vi kiểm chứng](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ](diagrams/BUSINESS_WORKFLOWS.md#wf-05)

## WF-06 · Kiểm duyệt nội dung

**Phạm vi và điều kiện** TA. Manager có sản phẩm và ảnh phù hợp; chuẩn bị nội dung tiếng Việt.

**Diễn tiến và kết quả** Lưu bản nháp và ảnh; hệ thống kiểm tra tệp và kích thước; Manager đánh giá nội dung/bản địa hóa, duyệt để công bố; Admin quản lý phiên bản hiển thị riêng; khách xem nội dung đã công bố và gửi góp ý.

**Ngoại lệ** Ảnh lỗi không qua kiểm tra; nháp không hiện cho khách; kiểm duyệt nội dung cần con người.

**Giá trị quản trị** Kiểm soát chất lượng hình ảnh và mô tả dành cho người mua.

[Bằng chứng và phạm vi kiểm chứng](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ](diagrams/BUSINESS_WORKFLOWS.md#wf-06)

## WF-07 · Khảo sát và cải thiện

**Phạm vi và điều kiện** TIM/RES → CS. Khảo sát được mở; có đơn giao thành công hoặc hồ sơ đủ điều kiện hoàn tất.

**Diễn tiến và kết quả** Hệ thống gửi lời mời; khách chọn đúng đơn/hồ sơ và gửi; hệ thống lưu điểm, đưa điểm thấp hoặc góp ý ưu tiên vào danh sách xem xét; nhân viên phân loại, tạo nhiệm vụ và cập nhật kết quả; Manager xem tổng hợp.

**Ngoại lệ** Gửi lặp không tạo thêm phản hồi hợp lệ cho cùng ngữ cảnh. Bảng hỏi chất lượng 25 mục là minh họa.

**Giá trị quản trị** Khép vòng phản hồi thành công việc có người theo dõi.

[Bằng chứng và phạm vi kiểm chứng](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ](diagrams/BUSINESS_WORKFLOWS.md#wf-07)

## WF-08 · Quản trị hệ thống

**Phạm vi và điều kiện** Quản trị → các module. Có Admin đang hoạt động và fixture dành riêng để thay đổi.

**Diễn tiến và kết quả** Admin mở Tài khoản để tạo/chỉnh/vô hiệu hóa; có thể chỉnh vai trò trong điều kiện cho phép; Dữ liệu nền quản lý danh mục và đơn; đăng nhập lại tài khoản thử để kiểm tra hiệu lực; Admin giám sát nghiệp vụ.

**Ngoại lệ** Giữ liên kết nghiệp vụ; xóa tài khoản chỉ có ở backend và bị chặn khi đã có dữ liệu liên quan. Reset tạo database mới cần snapshot và bước đổi kết nối.

**Giá trị quản trị** Tách quyền cấu hình khỏi xử lý hằng ngày.

[Bằng chứng và phạm vi kiểm chứng](06_FUNCTIONAL_VERIFICATION.md) · [Sơ đồ](diagrams/BUSINESS_WORKFLOWS.md#wf-08)

## Mô tả sáu module

| Module | Vấn đề và công việc doanh nghiệp | Công việc của khách và dữ liệu đầu ra | Quy tắc, liên thông và giới hạn |
| --- | --- | --- | --- |
| RES | Quản lý/CSKH tiếp nhận cảnh báo, mở hồ sơ, trao đổi, đề xuất chi phí. Quản lý phân công và duyệt. | Khách gửi yêu cầu, ảnh, xem phương án đã duyệt, chọn và nhận kết quả. Hồ sơ lưu hội thoại, phương án và trạng thái. | TIM/REL đưa vấn đề vào RES, RES mời CS sau hoàn tất. Điều phối và xác minh thủ công. |
| REL | Quản lý/CSKH đối chiếu dữ liệu đóng gói và điều chỉnh, Admin/Quản lý xem chất lượng nhà bán. | Khách gửi yêu cầu điều chỉnh, xác nhận đúng hoặc báo sai/thiếu. Lưu lịch sử kiểm chứng và kết luận nhận hàng. | TIM bị chặn khi kiểm chứng chưa đạt. RES trả kết luận về REL, báo cáo chờ xác minh đứng ngoài mẫu sai sót xác nhận. |
| SEC | Admin công bố chính sách theo mục đích, Quản lý xử lý sự cố được báo. | Khách đọc chính sách, chọn đồng ý, gửi sự cố, xem kết quả. Lưu lựa chọn theo phiên bản và hồ sơ. | Vai trò và quyền sở hữu giới hạn truy cập. Phạm vi là quản trị quyền riêng tư; xem WF-05. |
| TIM | Logistics thuộc đơn và Quản lý cập nhật ETA/mốc, xem xét đổi phương thức. Hệ thống rà soát rủi ro. | Khách xem hành trình, khai ngày cần, so sánh và gửi yêu cầu. Lưu hành trình, phương thức và quyết định. | ETA đầu giữ làm cam kết, bàn giao phụ thuộc REL, trễ liên thông RES, giao thành công liên thông CS. Nguồn vận chuyển mô phỏng. |
| TA | Quản lý kiểm tra ảnh, nội dung tiếng Việt, duyệt và công bố. Admin cấu hình phiên bản hiển thị. | Khách xem bản công bố và góp ý theo phiên bản. Lưu ảnh, nội dung, lần duyệt và góp ý. | Kiểm tra kỹ thuật bằng quy tắc, bản địa hóa và đánh giá nội dung do người thực hiện. |
| CS | Admin quản lý trạng thái khảo sát, Quản lý xem tổng hợp, Quản lý/CSKH xử lý góp ý theo phạm vi. | Khách đánh giá theo đơn hoặc hồ sơ, xem lịch sử, gửi góp ý. Lưu câu trả lời, điểm, nhiệm vụ và kết quả. | Lời mời từ TIM/RES. Điểm thấp hoặc góp ý ưu tiên vào danh sách xem xét. Bảng hỏi chính thức chờ ACAD-01. |
