# Commit Draft · SESSION-009

Chưa commit. Người dùng review rồi commit với nội dung sau.

```text
feat(cs): version the illustrative questionnaire and separate KPI codes

Label the demo questionnaire on survey, variable and KPI pages.
Store quality answers by variable code with a questionnaire version.
Rename operational KPIs to KPI_RES01…KPI_CS03 and read survey-based KPIs
from declared variable codes instead of item positions.
Migrate existing positional answers and KPI targets without data loss.
Update tests, demo seed, release check and Phase 08 documents.

Refs: PHASE-008-B, SESSION-009
```

Đường dẫn cần stage:

```text
backend/prisma/schema.prisma
backend/prisma/migrations/20261129000400_academic_alignment/
backend/prisma/demo.ts
backend/src/modules/cs/
backend/src/shared/kpi/
backend/test/core-data.test.cjs
frontend/src/features/service/KpiPage.tsx
frontend/src/features/service/SatisfactionPage.tsx
scripts/verify-release.mjs
docs/architecture/SYSTEM_ARCHITECTURE.md
docs/requirements/PRODUCT_SCOPE.md
docs/phase-008/*.md
docs/phase-008/evidence/session-009/
docs/project-memory/
```

Không stage 11 ảnh `docs/phase-008/evidence/*.png` chưa rõ nguồn gốc.

[Nhật ký phiên](sessions/SESSION-009.md) · [Lịch sử commit](COMMIT_HISTORY.md)
