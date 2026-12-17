# Session 8 — S02.1 implementation checkpoint

Later provider checkpoint: [Neon verification](verification-neon-session-8.md)
records seven migrations, the managed-owner fix and 16 passing provider checks.
The six-migration/local-only results below are preserved as historical evidence.

2026-12-17. Workspace: ~/Documents/aliff-works/ruqio. This supersedes the earlier
source-availability blocker in verification-session-8.md; it does not overwrite
historical evidence. Supplement intake committed as 7883ea3. Implementation uses
new ENG-003–005 decisions, not fabricated historical ADR approvals.

## Actual outcome

Safely integrated all 14 supplement files. Read every document/registry and
validated 94 candidate entities, 47 candidate endpoints and 163 acyclic proposed
task dependencies. Existing code, lockfile and Git history were preserved. The
original ZIP is retained in ../ruqio-handoffs with checksum in evidence.

Implemented a local/test foundation with 20 tables across auth/app/billing/ops/audit
and six reviewed Drizzle migrations. PostgreSQL 17.12 is installed project-locally;
the npm binary wrapper carries a beta suffix, while the database reports 17.12.
Migrations were replayed on fresh clusters and applied to the workspace's private
persistent local database. No real accounts or admin principals were seeded.

## Stage assessment

| Stage | Implemented and verified locally | Remaining gate |
| --- | --- | --- |
| S01 | Supported isolated Node/pnpm, real lockfile, frozen install, format/lint/types/unit/build/browser checks | Remote clean-checkout CI not run |
| S02 | Additive supplement, source states, reviewed physical mappings, task/dependency/gap records | Historical full transcripts remain unavailable; not invented |
| S03 | 22 reserved modules, active public contracts, server-only entry points and forbidden-import checks, API envelopes, schema-derived mutation OpenAPI | Full product modules/routes intentionally await their releases |
| S04 | Tokens, Button/Card/Input/Dialog, labels/errors, focus trap/restoration, reduced motion, EN/BM, local-only gallery, 320px reflow, 720/1080 TV controls | Physical TV, screen-reader/manual WCAG review, reviewed production fonts/art |
| S05 | PostgreSQL 17, Drizzle, separate restricted roles, FORCE RLS, composite FKs, owner existence, transaction-local scope, idempotency, concurrency/fault tests | Actual Neon pool/provider behavior; deployment-role provisioning |
| S06 | Better Auth verified email/password/reset configuration, parent and separate MFA admin guards, family/child atomic creation, Free limits, zero wallet/Tuni, revoked-session checks | Google OAuth client credentials/integration validation, actual email transport, real admin provisioning, external hardening |
| S07 | Durable outbox/atomic replay projection, restricted standalone worker command, parent SSE/GET fallback, private local launcher, encrypted isolated recovery drill, container source | Physical devices, VPS audit, real Neon, Docker build, external recovery/storage and production worker hardening |
| S08 | Applicable local checks pass with preserved evidence and release-relative task status | **v0.1 NOT RELEASE READY**; external and manual gates remain |

## Verification results

| Command / check | Actual result |
| --- | --- |
| pnpm install --frozen-lockfile --offline | Pass, real cached dependency artifacts |
| pnpm check | Pass: structural/import checks, formatting, zero-warning lint, strict types, 12 unit tests, optimized Next build and compiled worker |
| pnpm test:integration | Pass: 21 tests on real PostgreSQL 17.12 |
| Critical integration coverage | 98.34% lines, 96.51% branches, 100% functions in explicitly listed implemented contracts/actor/transaction/workflow/worker files; not whole-product coverage |
| pnpm test:e2e | Pass: 14 Chromium tests, including axe, 320px reflow, reduced motion, modal focus, EN/BM and 720/1080 TV layout |
| pnpm test:platform | Pass: live built-app HTTP auth, verification, idempotency, strict DTOs, 64KiB limit, origin denial, child access, entitlements, admin default-deny, SSE and logout |
| Synthetic local recovery | AES-256-GCM authenticated snapshot restored into a second fresh PostgreSQL cluster; tampering and nonempty restore rejected; parent session/profile and RLS checks pass |
| Private persistent local setup | PostgreSQL 17.12, 20 tables, 6 migrations applied; no real users/admin grants |
| Local launcher smoke | Temporary copy started correctly, health 200, unauthenticated family 401, real Ctrl-C clean exit with no unhandled error |
| npm dependency audit | 0 known advisories after esbuild override; binary/platform audits are separate |
| Docker | CLI receives SIGKILL (-9) before version output, including outside sandbox; local image build NOT VERIFIED |
| GitHub CI / physical TV / Neon / VPS | NOT RUN / no access provided |

Evidence is under evidence/session-8-s02.1/. Temporary test clusters and launcher
copies were removed. Private local credentials remain only in ignored .local,
with mode 0600 files and mode 0700 directory. Verification mail is private and
local/test only; test mail directories are removed. No tokens or credentials are
persisted in transport idempotency results. No production access, deployment,
purchases, payments or messages to others occurred.

## Invariant evidence

- Family creation and owner membership are atomic, with a deferred composite owner
  FK plus one-owner uniqueness; failure after owner insertion rolls back all rows.
- Parent identity is verified server-side; request familyId is rejected. Runtime
  roles have no ownership/BYPASSRLS and privileged misconfigured connections are
  refused. No-context and other-family queries fail closed through pooled reads.
- Concurrent same-key retries produce one family/effect. Changed payload conflicts.
  Free child quota is locked transactionally; four competing requests create three.
  Injected initialization failure leaves no orphan preferences/wallet/Tuni.
- Child wallets initialize to zero with no balance-edit privilege. This does not
  implement v0.2 economic settlement, reservations, rewards or permanent growth.
- Admin proof uses provisioned roles, explicit TOTP, a separate hashed credential,
  8h maximum/15m idle, failure lockout, role checks, revocation and append-only audit.
  Public synthetic /admin preview contains no protected admin data.
- Worker projection and receipts commit together; failure/retry/concurrent workers
  produce one projection per source. Parent streams acquire temporary pooled
  connections, recheck auth every 60s, heartbeat every 25s and cap replay at 200/24h.

## Limits that remain explicit

The recovery helper is a synthetic foundation drill, not a production pg_dump/PITR,
R2 retention, financial recovery or deletion-replay system. No production RPO/RTO
claim is made. SSE stream limits are process-local; multi-instance enforcement,
retention jobs and complete reconnect/fallback UI wiring remain later hardening.
The GET fallback exists; it does not imply all future product screens are wired.
API routes are gated to configured loopback local/test environments and fail closed
elsewhere. Real email/Google credentials must be integrated and verified before
external use. Child/device authentication and gameplay remain v0.2 work; parent
and admin credentials cannot be reclassified using client actor headers.

The readiness endpoint deliberately remains 503. CI is configured but no remote
repository/CI execution was created or claimed. Docker/container sources are
unbuilt. Physical TV compatibility, full WCAG conformance and external family
readiness require evidence. No v0.2 gameplay began across the S08 gate.
