# Session 8 execution contracts
Stage names and objectives C (Session 7 §40); detailed sequencing and deliverables P, constrained by R/C rules. Existing local work must be inspected first; do not reset or reinitialize an existing repository.

| Stage | Tasks (existing IDs) | Deliverables and exit evidence |
|---|---|---|
| S01 verification | 001,004,005,024 | Inspect Git, supported Node/pnpm, review security advisories, install and lock, run lint/typecheck/unit/build/browser tests; record commands and failures. |
| S02 governance | 003 | Integrate this supplement, reconcile source gaps, record new ADRs and task readiness. |
| S03 architecture | 002,018 | 22 module boundaries; client-safe index and server-only exports; ESLint import enforcement; shared contracts, workflow transaction ownership, route shells, error envelope; test forbidden imports and no protected data in public shells. |
| S04 design/i18n | 015–017,020 | CSS tokens, accessible button/card/input/dialog/focus primitives, responsive shells, next-intl en-MY/ms-MY, dev-only gallery, TV safe area and keyboard harness. Verify key parity, keyboard, reduced motion, contrast, 320px reflow and 720/1080 TV layout. No production art claims. |
| S05 data | 006–008,024 | Local/test PostgreSQL, Drizzle schema and reviewed migrations, distinct roles, transaction-local tenant context, composite FKs, FORCE RLS, idempotency infrastructure; real PG pooled cross-tenant tests, migration replay and rollback plan. Reconcile logical tables before migration. |
| S06 identity/family | 009–014,026 | Better Auth parent registration/verification/session, owner family, minimal child profile, atomic wallet/Tuni/default entitlement initialization, separate actor guards, admin MFA foundation. Test concurrent creation, quotas, rollback, wrong actor and tenant, session revocation. Do not expose child gameplay before child/device auth. |
| S07 platform/TV | 019–023,025 | Outbox/worker and SSE feasibility, fallback polling, physical TV harness, read-only VPS audit only with access, local container build, isolated backup restore. Record hardware/browser versions and observed focus/connection timings. Staging only with authorization and isolated resources. |
| S08 verification | 024,025,026 and all v0.1 | Review all 26 Foundation packages; CI/build, real PG tests, accessibility, security, physical TV, restore, documented readiness. Readiness endpoint stays 503 until dependencies genuinely ready. No production release. |

S03 and S04 can overlap; S05 role/context tests precede protected S06 writes; S07 harness starts early. External TV/VPS access may block only the affected gate, not local work. S08 cannot mark v0.1 passed without evidence. v0.2 begins after Foundation gate or explicitly documented scope resolution; no silent bypass.

For each task record source IDs, acceptance tests, dependencies, files changed, actual commands/results, remaining risk and status. P0 is release-relative. XL split before execution. No automatic feature work in this documentation task.
