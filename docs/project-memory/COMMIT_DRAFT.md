# Commit Draft

## Commit title

`feat(foundation): initialize CrossCare portals and API`

## Commit body

```text
Set up npm workspaces, TypeScript, ESLint, and Prettier.
Add shared React routing, design primitives, and two role-based portals.
Build NestJS health, JWT authentication, and scoped order APIs with Swagger.
Add Prisma SQLite schema, initial migration, and repeatable demo seed.
Initialize architecture docs, Project Memory, and foundation verification.

Limitations: the six service workflows and KPI calculations are deferred.
Refs: PHASE-001, SESSION-001
```

## Phạm vi và file chính

`frontend/`, `backend/`, `package.json`, `package-lock.json`, cấu hình gốc, `README.md`, `AGENTS.md` và `docs/`.

## Kiểm thử và giới hạn

Xem [SESSION-001](sessions/SESSION-001.md) và [KNOWN_ISSUES](KNOWN_ISSUES.md). Nghiệp vụ 12 cặp chức năng và công thức 18 KPI nằm trong các Phase sau.

## Review và commit

Kiểm tra `git status --short`. Chỉ stage đường dẫn đã review. Dùng `git diff --cached` để kiểm tra nội dung staged. Nhập title và body ở trên vào trình soạn thảo do `git commit` mở.
