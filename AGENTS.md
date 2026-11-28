# Hướng dẫn làm việc với CrossCare

## Bắt đầu phiên

1. Đọc tài liệu trong `docs/project-memory/`, đặc biệt PROJECT_CONTEXT, PROJECT_STATE, ROADMAP, BACKLOG, DECISIONS, KNOWN_ISSUES, HANDOFF, COMMIT_DRAFT nếu có và các session liên quan.
2. Kiểm tra `git status`, `git log` và xác minh checkpoint gần nhất. Kiểm tra mã nguồn, cấu hình, dependency và các thay đổi đang có; đối chiếu và ghi lại sai khác với tài liệu.
3. Xác định Phase và phạm vi người dùng giao. Lập kế hoạch triển khai và xác định file cần sửa.

## Trong phiên

- Giữ nguyên quyết định stack trừ khi có lý do kỹ thuật được ghi nhận. Sửa phần cần thiết, kiểm tra sau thay đổi quan trọng và tránh mở rộng Phase.
- Giữ các thay đổi của người dùng. Ghi nhận lỗi và giới hạn thực tế. CrossCare không triển khai tính năng AI.
- Người dùng đã cho phép tự stage các đường dẫn thuộc phiên và tạo commit local sau khi kiểm thử. Kiểm tra index trước khi stage và giữ nguyên các thay đổi riêng của người dùng. Không tự push, stash, rebase, đổi lịch sử, ghi đè checkout, xóa branch, reset hoặc clean. Không tự động xóa dữ liệu hay chạy migration phá hủy.

## Kết thúc phiên

- Kiểm tra diff, trạng thái Git và chạy checks phù hợp. Chỉ báo PASSED cho checks thực sự thành công. Ghi BLOCKED hoặc NOT_RUN kèm lý do khi phù hợp.
- Cập nhật Project Memory, thêm session log mới, làm mới commit draft và giữ lịch sử cũ. Không ghi secrets. Chỉ ghi checkpoint vào COMMIT_HISTORY sau khi xác minh bằng Git.
- Báo cáo kết quả, hash commit đã xác minh và mời người dùng review; chuyển Phase khi người dùng nghiệm thu.
