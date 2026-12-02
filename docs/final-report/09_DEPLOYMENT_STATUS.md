# Tình trạng triển khai

| Lớp | Local | Trực tuyến |
| --- | --- | --- |
| Frontend | VERIFIED · bản production được Edge tải ở cả hai cổng | Người dùng thông báo Vercel triển khai thành công. BLOCKED cho xác minh độc lập vì chưa có URL |
| Backend | VERIFIED · NestJS health và luồng đọc/ghi trên fixture | BLOCKED · URL Render và phiên bản deploy chưa xác nhận |
| Database | VERIFIED · replica set local, kiểm tra dữ liệu sau restart | BLOCKED · chưa xác nhận kết nối của bản hosted với Atlas |
| Nghiệp vụ | Kiểm tra theo V01–V16 | BLOCKED · thiếu URL và môi trường cho phép ghi |
| Khởi động sau nhàn rỗi | Chưa đo thời gian cold start | BLOCKED · loại gói Render và thời gian request chưa xác nhận |

GitHub báo kiểm tra Vercel thành công trên nhánh develop. Đích kiểm tra dẫn đến trang quản lý triển khai và chưa xác định được URL ứng dụng công khai. Trạng thái build này không xác nhận backend, kết nối Atlas hoặc luồng đăng nhập. [Kiểm tra Vercel của nhánh develop](https://vercel.com/danh0504xs-projects/cross-care/5FUEjvK1mJTPAUgt2aMVuJM5Ew77)

Vercel có build cho workspace và SPA fallback. Backend cần đúng origin frontend, cấu hình chạy và đường dẫn database, trong khi frontend trỏ đến URL API. Khi có URL, kiểm tra trang login, URL sâu, `/api/health`, đăng nhập và đọc đơn của tài khoản demo. Chỉ chạy ca ghi trên môi trường fixture được phép. So sánh thời gian request lần đầu sau nhàn rỗi và lần ngay sau đó. [Runbook](../operations/DEPLOYMENT.md) · [Chẩn đoán đăng nhập](../project-memory/sessions/SESSION-039.md)
