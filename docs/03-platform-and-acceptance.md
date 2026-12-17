# Ruqio — Platform and acceptance baseline v2.0

## Architecture and security (NFR-01)
Existing VPS + Neon PostgreSQL + Cloudflare R2; modular monolith. Candidates Next App Router, TypeScript strict, Tailwind, shadcn, Motion, Norigin, Drizzle, Better Auth, Zod, next-intl, SSE, PostgreSQL jobs, Caddy, Docker Compose, GitHub Actions, Vitest, Playwright, Resend. Final choices Session 5. Local/test/staging/prod isolated credentials/data, synthetic nonproduction data, staging restricted/noindex. 2GB VPS preferred subject benchmark. Tenant context server-derived, enforce every read/write/file/cache/event/job; RLS subject pooled transaction validation, restricted DB roles. Secure cookies, CSRF, validation, security headers, rate limits, revocation. Atomic domain operations, unique event IDs, constraints, locking, outbox; external calls outside transactions.

## Privacy (NFR-02)
Malaysia PDPA readiness, bilingual notice, tester consent and incident procedure before external alpha; legal review before commercial; assess processors, cross-border transfers, DPO and notification obligations. No advertising tracking, public child profiles/chat, religious rankings or child upsells. Parent-only photo upload, validate/decode/reencode/strip EXIF, private R2, signed URL 5m, owner export 24h. Reviewed photo delete 30d after review, unreviewed max 90d; delete thumbnails/temp files, preserve completion. Logs 14d, security 90d, raw analytics 90d, deidentified aggregate 24mo, expired auth tokens purge within 7d, pairing codes 24h. Deletion immediate disable, 30d recovery then purge/anonymize legal exceptions; reapply deletions after backup restore. Financial records statutory period. No secrets, private URLs or sensitive bodies in logs.

## Performance and reliability (NFR-03)
Targets subject benchmark: web p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; warm dashboard p95 ≤2s, API reads ≤300ms/mutations ≤750ms, approval ≤1s, realtime after commit ≤2s, TV usable ≤5s, focus ≤100ms, pairing after confirm ≤5s. 99% early/99.5% commercial availability internal targets. SSE no dedicated DB connection per client, reconnect jitter, polling fallback. Durable jobs retries/leases/failure visibility: approval grouping 15m, expiry/reservation 5m, unresolved payments 15m, retention/tokens/deletion/analytics/backups/wallet reconcile daily, weekly summaries local schedule. Business expiry independent of jobs. Graceful dependency failures, no offline writes.

## Recovery and operations (NFR-04)
Encrypted daily logical backups R2, daily 14d/weekly 4w, verify each, monthly restore and before launch. Separate keys, versioned config, recoverable secrets. Alpha/beta RPO/RTO ≤24h; commercial RPO ≤1h/RTO ≤4h requires verified PITR or more frequent recovery mechanism. Reconcile payments, wallet, reservations, jobs, deletions after restore. Structured correlation logs, audited privileged actions, system health, alerts and incident detect/contain/assess/remediate/notify/recover/review. CI lint/types/unit/Postgres integration/build/staging smoke/manual prod approval; versioned images, compatible migrations, rollback, feature flags not auth.

## Capacity and economics (NFR-05)
Per active family/month illustrative 300 completions, 3000 API requests, 10 photos ×300KB, 7.5 TV hours. Upgrade review sustained CPU >70%, memory >80%, DB storage/compute approaching 70%, pool saturation, job backlog or SLO failure. Free variable cost ≤RM0.10, paid ≤RM0.25, gross margin ≥75% preferred 80%, payment fees ≤3% where achievable; actual FPX fee recalibration. No Redis/Kubernetes initially. First-party aggregate analytics PostgreSQL; no child session recording.

## Accessibility and engineering (NFR-06)
WCAG 2.2 AA target, 44px mobile/64px TV targets, TV safe area 5%, text ≥24px, focus, semantic labels, status not colour alone, reduced motion. Physical Samsung/LG/Android TV tests; Android Chrome/iPhone Safari/tablets/desktop Chrome Edge P0; Firefox/Safari desktop P1. Minimum TV versions to establish. BM/EN from first playable, UTC/IANA local periods, MYR sen, Arabic direction/font where needed. Critical domain 90% branch coverage, overall 70% line target; scenario coverage more important. Real PostgreSQL integration, concurrency, security, E2E, accessibility, localization, load and recovery tests.

## Mandatory acceptance matrix (planned, not executed)
| ID | Scenario | Pass condition |
|---|---|---|
| AC-01 | Family isolation | Cross-tenant reads/writes/files/events denied |
| AC-02 | Restricted sessions | Kid/TV cannot use parent API; revocation effective |
| AC-03 | Auth | Rate limits, admin MFA, secure pairing/reset verified |
| AC-04 | Activity lifecycle | Auto/standard/photo, retry, late approval, backdate and snapshots correct |
| AC-05 | Shared activity | Base credit/Tuni once, eligible contributions only, solat dedup |
| AC-06 | Concurrency | Duplicate approval, bounty, inventory, quota and wallet races safe |
| AC-07 | Journeys | All three types, both Days modes, gates, skips, edits, pause/restart correct |
| AC-08 | Economy | Reservations, expiry, fulfilment, refunds, hadiah, penalty floor correct |
| AC-09 | Powerups | Skip block, shield restoration, multiplier midnight/retry correct |
| AC-10 | Growth | Permanent unique achievements/Tuni, avatar unlocks correct |
| AC-11 | TV | Physical devices complete remote-only core flow, focus and pairing work |
| AC-12 | Realtime/offline | Reconnect reconciles; offline writes denied; private cache protected |
| AC-13 | Billing | Verified FPX, duplicate/out-of-order webhook, renewal/grace/refund correct |
| AC-14 | Downgrade | Retained children grandfathered, restricted progress preserved, quotas enforced |
| AC-15 | Privacy | Photo purge, export, deletion/recovery and restore deletion replay verified |
| AC-16 | Safety | No prohibited tracking, ads, child upsell, religious/sibling ranking |
| AC-17 | Operations | Durable job recovery, monitoring, incident drill, deploy/rollback pass |
| AC-18 | Recovery | Restore and commercial RPO/RTO demonstrated |
| AC-19 | Performance | Representative load and device benchmarks documented |
| AC-20 | Accessibility | Bilingual, reading modes, keyboard/touch/remote and WCAG review pass |
| AC-21 | Commercial | SSM, merchant approval, privacy/terms/refunds, support readiness verified |
| AC-22 | Content | Complete bilingual inventory reviewed and playtested |

## Open dependencies
VPS specifications, domain/trademark clearance, actual Neon/R2 limits and recovery, RLS pooling PoC, physical TV model support, payment provider rates/approval, SSM structure, legal/tax review, exact content rows/assets, anti-abuse switching/timezone rules, measured performance and costs. No tests, deployment or compliance certification completed.
