# Kiến trúc hệ thống

CrossCare dùng client–server. React 19, TypeScript, Vite và React Router dựng hai portal. Tailwind 4 và các component shadcn/ui theo mô hình mã nguồn cục bộ cung cấp nền tảng UI. TanStack Query quản lý dữ liệu API. Recharts được cài cho các phase báo cáo.

NestJS là modular monolith dùng REST, DI, class-validator và Swagger. Luồng request đi qua controller, service và Prisma ORM tới SQLite. Frontend dùng chung API client và lấy role từ `GET /api/auth/me`. Backend tải danh tính và role hiện tại từ DB sau khi xác minh JWT HS256. Access token có hạn một giờ, lưu theo tab qua sessionStorage và xóa khi đăng xuất. Nest trả lỗi dạng chuẩn của framework.

| Thư mục                    | Vai trò                                               |
| -------------------------- | ----------------------------------------------------- |
| frontend/src/features      | Auth, tổng quan và hiển thị đơn                       |
| frontend/src/layouts       | Layout auth, business và customer                     |
| frontend/src/routes        | Route guards, danh mục sáu module và trang trạng thái |
| frontend/src/components/ui | Controls, card, dialog, table, status                 |
| backend/src/modules        | Auth, Users, Orders và sáu module nghiệp vụ           |
| backend/src/shared         | Vị trí thông báo, KPI và storage                      |
| backend/src/database       | Prisma Client và cấu hình SQLite                      |
| backend/src/simulator      | Khung tích hợp dữ liệu giả lập                        |
| backend/prisma             | Schema, migration và seed                             |
| docs                       | Kiến trúc, yêu cầu và Project Memory                  |

## Database ban đầu

| Bảng     | Quan hệ và ràng buộc                                                   |
| -------- | ---------------------------------------------------------------------- |
| User     | Email duy nhất, Role enum qua Prisma, hash scrypt                      |
| Customer | 1–1 User qua userId duy nhất                                           |
| Seller   | 1–n Product                                                            |
| Product  | SKU duy nhất, thuộc Seller                                             |
| Order    | Thuộc Customer và Product, có thể gán User phụ trách CSKH và logistics |

Giá trị VND lưu dưới dạng số nguyên đồng. Migration thiết lập khóa ngoại và index theo phạm vi đơn hàng. Client SQLite dùng WAL, foreign keys và timeout ghi 5 giây. Seed dùng transaction ngắn cùng ID ổn định. Khi triển khai về sau, dùng storage bền vững và một instance Backend.

## API Phase 1

| Method | Route           | Quyền                                    |
| ------ | --------------- | ---------------------------------------- |
| GET    | /api/health     | Public, truy vấn DB                      |
| POST   | /api/auth/login | Public, email và password                |
| GET    | /api/auth/me    | JWT hợp lệ                               |
| GET    | /api/orders     | JWT và Role Guard, truy vấn theo phạm vi |
| GET    | /docs           | Swagger, môi trường phát triển           |

Admin và manager xem toàn bộ danh sách. Support và logistics xem đơn được gán. Customer xem đơn thuộc hồ sơ của mình. Danh sách trả dữ liệu tóm tắt, không trả hash hoặc dữ liệu liên hệ. Khi mở rộng module, dùng lời gọi service trực tiếp và query invalidation/polling khi cần đồng bộ.
