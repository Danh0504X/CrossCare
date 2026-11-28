# Conventions

- Dùng PascalCase cho component, class và model; camelCase cho member, kebab-case cho thư mục và file Nest. Role enum dùng UPPER_SNAKE_CASE.
- Tổ chức theo feature; UI cơ bản ở components/ui; các tích hợp dùng chung ở shared. Không thêm thư mục trống.
- API REST dưới /api, tài nguyên số nhiều. Validate DTO và trả HTTP status chuẩn qua Nest; log lỗi để chẩn đoán và không trả thông tin xác thực.
- SQLite schema thay đổi qua migration. Dùng khóa ngoại, index theo truy vấn, số nguyên VND và transaction ngắn cho nhiều bước.
- Dùng TypeScript strict, ESLint, Prettier và UTF-8/LF. Component có nhãn và focus rõ. Business ưu tiên desktop, Customer ưu tiên mobile.
- Chạy build, typecheck, lint và kiểm thử phù hợp. Ghi riêng checks chưa chạy; thêm regression test khi cần.
- Conventional Commits. Agent được người dùng cho phép tự stage phạm vi phiên và tạo commit local sau kiểm thử. Giữ thay đổi riêng của người dùng và tôn trọng index có sẵn. Tạo một session log mới mỗi phiên. Project Memory không lưu secrets.
