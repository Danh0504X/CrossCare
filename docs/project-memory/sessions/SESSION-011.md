# SESSION-011 · Chuyển SQLite sang MongoDB/Mongoose

Ngày 2026-11-29 (Asia/Saigon). HEAD đầu phiên `dfa6c17`. Working tree có thay đổi và ảnh bằng chứng từ phiên trước. Phiên này chuyển persistence theo yêu cầu mới, giữ phạm vi nghiệp vụ và không stage/commit.

## Triển khai

- Thêm model và repository Mongoose cho 25 collection. Giữ chuỗi ID, index đơn/ghép, dữ liệu nullable, enum, blob ảnh và quyền lọc theo quan hệ. Backend dùng `MONGO_URL`, health dùng MongoDB ping.
- Gỡ Prisma CLI, SQLite adapter, migration đang chạy và script copy SQLite. Bộ seed chạy trên MongoDB. Bài test dùng database local có tên sinh riêng.
- MongoDB Windows trên 27017 là standalone. Chạy thêm replica set `crosscareLocal` tại 27018, trong thư mục `backend/data/mongo-demo` chỉ bind loopback. Service 27017 giữ nguyên. Dùng transaction Mongoose cho thao tác nhiều bản ghi, tuần tự trên một session. Ghi phiên bản nội bộ ở đối tượng chung để xử lý một số thao tác đồng thời dựa trên kiểm tra liên collection.
- Nhập `backend/prisma/dev.db` chỉ đọc vào `crosscare_demo`. Tệp nguồn vẫn còn. Lệnh nhập từ chối database đích đã có dữ liệu.
- Cập nhật hướng dẫn local và cấu hình tách Render/frontend. Atlas chưa kết nối vì người dùng sẽ tự đặt URI sau.

## Bằng chứng

- So sánh 37 document trên 25 collection với SQLite theo khoá chính. Khớp các trường, ngày, JSON, hash mật khẩu và byte ảnh. Không ghi giá trị nhạy cảm vào log.
- Build, kiểm tra kiểu, lint, hồi quy Jest và kiểm thử phát hành Edge trên local. Hồi quy TIM chạy hai yêu cầu đồng thời, chỉ một yêu cầu được tạo.
- Bài test phát hành xem sáu module, đủ 18 KPI và đối chiếu báo cáo sau khi khởi động lại tiến trình dùng cùng database MongoDB.
- Hai seed giữ trạng thái dữ liệu đã nhập. Database SQLite không còn là dependency runtime. Công cụ nhập legacy một lần dùng SQLite tích hợp của Node.
- Atlas/Render và backup/restore trên Atlas: NOT_RUN.

## Hạn chế và bàn giao

Repository dùng Mongoose và giữ hợp đồng thao tác nội bộ của các service hiện có. Một số quan hệ được đọc theo nhiều truy vấn, phù hợp với kích thước nguyên mẫu demo đã kiểm thử. Khi chuyển URI, cần chuẩn bị dữ liệu ở database Atlas đích. [Runbook](../../operations/DEPLOYMENT.md)

Commit đề xuất `feat(database): migrate CrossCare persistence to MongoDB`. Git index dành cho người dùng review; không stage, commit hoặc push trong phiên này.
