# Ruqio — Session 7 planning baseline

User blanket approval authorizes I04–I10 planning without routine confirmation. This is a planning supplement, not a verified implementation or a complete historical specification archive. I01–I03 remain approved in conversation. Latest confirmed decisions and superseding ADRs take precedence.

## Release roadmap

| Release | Outcome | Original full-time weeks (provisional) |
|---|---|---|
| 0.1 | Secure foundation, physical TV feasibility | 2–3 |
| 0.2 | First playable: setup, pair, submit, approve, synchronize, redeem, fulfil | 4–5 |
| 0.3 | Level/Days/Build, quests, skip, recurrence | 3–5 |
| 0.4 | Family experience, content, privacy, growth, reports | 3–5 |
| 0.5 | Prepaid FPX, entitlement lifecycle, commercial operations | 2–4 |
| 1.0 | Production verification and launch gates | 2–4 |

Original total 16–26 weeks is an aspiration, not a bottom-up estimate. Expanded work packages need decomposition and calibration. Commercial and family testing calendar dependencies are additional.

## Dependencies and readiness

- Foundation: audit VPS/OS, validate actual TV remote/browser, PostgreSQL pooled RLS, Better Auth actor separation, SSE/polling, worker and backup restoration.
- Core: canonical occurrence identity, atomic settlement, ledger/reservations, concurrency and device revocation.
- Adventure: reconcile physical entities, calendar pause abuse prevention, protected edits, bounty and gate dependencies.
- Family: private R2 evidence, bilingual/Islamic review, approved artwork, retention/export/deletion, co-parent permissions.
- Commercial: SSM, merchant approval, verified provider fees and webhook/reconciliation, pricing review, commercial recovery RPO 1h/RTO 4h.
- Launch: brand/domain clearance, legal/privacy review, physical TV matrix, accessibility, family testing, production operational evidence.

## Governance

22 modules, 32 epics, 15 product feature groups. Preserve canonical requirements, stable IDs, source references and verification evidence. No new business rules without documented resolution. No cross-family exposure, duplicate economic effects, negative available balances, unverified paid access or destruction of protected history. Critical domain branch coverage >=90%, overall line coverage >=70%. All gates currently unverified. Quotas must be enforced from the first relevant resource creation, not deferred to commercial launch. Privacy and authorization protections apply from first use.

## Session 8 entry

Start with repository audit or greenfield initialization, documentation compilation, pinned supported dependencies, strict TypeScript, pnpm, Next App Router, Tailwind v4, next-intl, synthetic fixtures and CI. Use local/test environments; no production changes or paid service activation without authorization. Reconcile affected requirements before migrations. Establish physical TV and pooled RLS feasibility early. Record actual commands, results, blockers and ADRs.

This file is a compact roadmap and readiness record. The detailed task list remains in the Session 7 conversation; the complete historical acceptance registry and source-to-task mapping are not yet compiled.
