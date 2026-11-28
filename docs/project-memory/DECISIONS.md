# Architecture Decisions

Ngày ghi nhận 2026-11-28.

| ID      | Vấn đề         | Quyết định và lý do                                                                                   | Phương án đã xem xét                       | Hệ quả                                                                        |
| ------- | -------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------- |
| ADR-001 | Tách nghiệp vụ | NestJS modular monolith và Controller–Service–Prisma để giữ triển khai đơn giản                       | Microservices, repository layer mỗi module | Module dùng chung DB, liên kết qua service khi có logic                       |
| ADR-002 | Dữ liệu demo   | SQLite, Prisma 7 và adapter better-sqlite3 cho DB local có migration                                  | PostgreSQL, server DB riêng                | Native addon và schema engine, một instance khi triển khai                    |
| ADR-003 | Giao tiếp      | REST, Swagger, TanStack Query để đọc dữ liệu có thể kiểm tra                                          | GraphQL, WebSocket ngay Phase 1            | Đồng bộ sau bằng invalidation hoặc polling                                    |
| ADR-004 | Hai portal     | Một React app, một backend và hai layout theo Role                                                    | Nhân đôi ứng dụng và nghiệp vụ             | UI guard để điều hướng; backend bắt buộc lọc dữ liệu                          |
| ADR-005 | Xử lý dữ liệu  | Dùng quy tắc và thao tác có thẩm quyền cho nghiệp vụ sau                                              | AI Vision, OCR, LLM                        | Không thêm AI SDK hay dữ liệu phân tích gán sai xuất xứ                       |
| ADR-006 | Cài đặt        | npm workspaces và một lockfile để cài đồng nhất                                                       | Hai lockfile độc lập                       | Chạy script với `-w frontend` hoặc `-w backend`                               |
| ADR-007 | Cây thư mục    | Gộp file nhỏ khi cùng trách nhiệm, UI nghiệp vụ khai báo theo danh mục route, chỉ tạo thư mục sử dụng | Tạo sẵn mọi thư mục định hướng             | Tách feature riêng khi có logic; backend giữ sáu module Nest rỗng có chủ đích |
| ADR-008 | JWT            | Bearer JWT một giờ, danh tính tra DB mỗi request và token lưu theo tab                                | Refresh token, quản lý phiên phức tạp      | Hết phiên cần đăng nhập lại; thu hồi riêng từng token chưa có                 |
| ADR-009 | Seed           | ID ổn định, upsert không cập nhật dữ liệu có sẵn và transaction ngắn                                  | Reset DB mỗi lần seed                      | Chạy lại giữ cả dữ liệu và mật khẩu đã tạo                                    |
