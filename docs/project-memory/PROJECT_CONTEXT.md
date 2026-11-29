# Project Context

CrossCare – CBEC Service Quality Enhancement System là Functional Prototype và Proof of Concept cho khóa luận Kinh doanh quốc tế về chất lượng dịch vụ và sự hài lòng trong CBEC Việt Nam. Mục tiêu là minh họa giám sát dịch vụ, phát hiện sự cố, điều phối phục hồi, phòng ngừa sai đơn và đo lường phản hồi với dữ liệu vận hành mô phỏng.

Business Portal phục vụ ADMIN, MANAGER, SUPPORT_STAFF và LOGISTICS_PARTNER. Customer Portal phục vụ CUSTOMER với dữ liệu cá nhân. Hai portal chia sẻ Backend REST và MongoDB/Mongoose. Tách quản trị hệ thống của ADMIN khỏi nghiệp vụ của MANAGER là yêu cầu ADMIN-01 của Phase 08-C.

Phạm vi có RES, REL, SEC, TIM, TA và CS, mỗi module có hai cặp chức năng. Danh mục, KPI và giới hạn được duy trì tại [Product Scope](../requirements/PRODUCT_SCOPE.md). [Kiến trúc](../architecture/SYSTEM_ARCHITECTURE.md) ghi stack và cấu trúc. [README](../../README.md) ghi quy trình cài đặt.

Nghiệp vụ nội bộ và KPI phải dùng dữ liệu thật của môi trường demo. Nguồn giao dịch ngoài được mô phỏng. Loại trừ giao dịch tiền thật, kết nối sàn, AI, đăng ký công khai và hạ tầng production phức tạp.
