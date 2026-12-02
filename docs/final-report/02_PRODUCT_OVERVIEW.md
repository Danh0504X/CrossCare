# Tổng quan sản phẩm
CrossCare là nguyên mẫu quản trị chất lượng dịch vụ trong thương mại điện tử xuyên biên giới. Đơn mô phỏng tạo bối cảnh để kiểm thử cảnh báo, hồ sơ, quyết định và phản hồi có lưu trữ. Khách theo dõi đơn và phản hồi ở Customer Portal. Admin, Quản lý, CSKH và Logistics vận hành hoặc giám sát ở Business Portal.

| Mục tiêu | Hai chức năng phối hợp |
| --- | --- |
| RES · Đáp ứng | Hỗ trợ chủ động và phục hồi dịch vụ |
| REL · Tin cậy | Kiểm chứng đơn và theo dõi chất lượng nhà bán |
| SEC · An toàn | Quản lý đồng ý và tiếp nhận sự cố |
| TIM · Kịp thời | Theo dõi vận chuyển và điều phối giao nhận |
| TA · Hữu hình | Quản lý nội dung hình ảnh và phiên bản hiển thị |
| CS · Hài lòng | Khảo sát và xử lý góp ý |

React cung cấp hai cổng trên chung dịch vụ NestJS. MongoDB replica set lưu tài khoản, đơn, mốc vận chuyển, hồ sơ hỗ trợ, chính sách, nội dung và phản hồi. Mọi thao tác chỉ thực hiện trong phạm vi được cấp. Dữ liệu mẫu tách khỏi hệ thống giao dịch bên ngoài. [Sơ đồ](diagrams/SYSTEM_OVERVIEW.md)

Nguồn đối chiếu gồm [phạm vi](../requirements/PRODUCT_SCOPE.md), [truy vết Phase 08](../phase-008/REQUIREMENTS_TRACEABILITY.md), [báo cáo Phase 08](../phase-008/PHASE_008_REPORT.md), [runbook](../operations/DEPLOYMENT.md), routes, màn hình, dịch vụ, mô hình lưu trữ và bộ kiểm thử. Roadmap còn dòng tổng hợp 08-C–08-E chưa bắt đầu trong khi mã và SESSION-029 đến 038 ghi phần triển khai đã có. Ma trận cũ chứa bằng chứng các checkpoint và dữ liệu SQLite lịch sử. Các kết luận hiện hành trong hồ sơ này dùng bằng chứng mới.

README mô tả bổ sung trường KPI khi seed lại. Seed nền hiện hành còn tái tạo năm tài khoản demo với ID và hash cố định. Kiểm thử xác nhận tài khoản demo đã chỉnh hoặc xóa được tạo lại và tài khoản tự tạo vẫn còn. Quy trình chỉ phù hợp với database demo được chọn. [Kết quả kiểm tra](06_FUNCTIONAL_VERIFICATION.md) · [Runbook](../operations/DEPLOYMENT.md)
