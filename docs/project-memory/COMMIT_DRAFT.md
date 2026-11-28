# Commit Draft

Index cuối SESSION-003 chứa snapshot Phase 1. Nếu chỉ commit phần đã stage, dùng nội dung đề xuất trong [SESSION-001](sessions/SESSION-001.md). Nếu tự review và stage thêm toàn bộ Phase 2/3 trước khi commit, nội dung đề xuất là:

```text
feat(service): establish CrossCare with delivery coordination and recovery

Set up React portals, NestJS REST, Prisma SQLite, and project memory.
Scope orders by owner and assignment and enforce account active status.
Add shipment milestones, ETA, delivery requests, and notifications.
Add support tickets, assignments, evidence notes, and recovery approvals.
Verify role-scoped HTTP flows, Edge portal workflows, and additive migrations.

Refs: SESSION-001, SESSION-002, SESSION-003
```

Các thay đổi Phase 3 chính gồm module TIM, RES và Notifications, migration bổ sung, frontend service feature và các test HTTP. [SESSION-003](sessions/SESSION-003.md) ghi các kiểm tra và [KNOWN_ISSUES](KNOWN_ISSUES.md) ghi giới hạn.

Dùng `git diff --cached` để kiểm tra snapshot đã stage, `git diff` để xem chỉnh sửa đang chờ và `git status --short --untracked-files=all` để thấy tệp mới. Sau khi tự stage các đường dẫn đã review, kiểm tra lại diff staged và dùng nội dung commit phù hợp với snapshot thực tế.
