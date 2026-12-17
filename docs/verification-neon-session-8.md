# Session 8 — Neon provider verification

2026-12-17. Continues the [local foundation checkpoint](verification-session-8-s02.1.md)
without replacing its historical evidence. Actual provider checks now resolve
GAP-004 for the implemented database foundation. This is not release approval.

## Scope and result

Created a dedicated synthetic-only PostgreSQL 17 Free project in Singapore,
`ruqio-s08-verification` (`broad-poetry-03946822`), with an empty baseline
`br-icy-term-biptduwa` and child `br-restless-mode-bihsxeel` named
`verification/s08-2026-12-17`. Project default compute minimum and maximum are
0.25 CU. No plan change, purchase, payment activation, production deployment or
real child/account data was involved. Existing unrelated Neon resources were
left untouched. No managed Auth/Storage/Functions feature was enabled.

All **16 provider checks passed** against PostgreSQL 17.12. Seven canonical
Drizzle migrations produce 20 tables and replay without duplicate application.
Migrations use a direct TLS connection; runtime verification uses restricted-role
pooled connections. The baseline still has zero Ruqio foundation tables.

| Check group             | Evidence                                                                                                                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Installer compatibility | Non-superuser Neon owner installs/replays seven migrations; separate local non-superuser installer also passes 21 integration tests                         |
| Least privilege         | Seven Ruqio roles are nonsuperuser/NOBYPASSRLS and not members of neon_superuser; all 12 app/billing/ops/audit tables have FORCE RLS and migrator ownership |
| TLS                     | App pooled client socket encrypted and certificate authorized with verify-full                                                                              |
| Tenant isolation        | Own children visible; missing context and forged family membership return no rows; cross-family insert denied; composite FK mismatch rejected               |
| Role separation         | App cannot read auth users; auth cannot read child tables; unprovisioned admin database role cannot read children                                           |
| Pool reuse              | 24 interleaved commit/rollback transactions over four observed backend PIDs retain correct isolation; transaction-local scope cleared afterwards            |
| Owner behavior          | SET LOCAL ROLE migrator, with no context, still sees no child rows under FORCE RLS                                                                          |
| Credential handling     | Active synthetic role passwords absent from statement query text after secure reprovisioning; six earlier matching utility records removed selectively      |

The privileged installer owner has BYPASSRLS on Neon; it is only used for schema
administration and synthetic fixture setup, never as an application runtime role.
This report does not claim an installer with no provider privileges can create
roles or install the baseline.

## Defect found and fixed

The first provider migration failed with SQLSTATE 42501 because the non-superuser
installer needed explicit membership/SET rights to transfer function ownership.
Local superuser installation had hidden this defect. The failing migration
transaction rolled back on the isolated child branch.

[ENG-006](decisions/ENG-006-managed-database-owner.md) records the explicit
pre-release corrections to bootstrap migrations 0001/0005 and additive 0006 for
existing development installations. Runtime privileges/RLS were not relaxed.
Migration journals and earlier Git history were preserved; no tenant reset or
destructive down migration occurred. Local test fixtures now run canonical
migrations through a non-superuser database owner.

The user's running local dev session, `.env.local`, local credentials and `.next`
were left alone. Its persistent database is not claimed to have applied 0006;
the normal launcher will apply outstanding migrations on its next restart.

## Provider-specific security observations

Neon requires plaintext password input for SQL role provisioning; it rejected a
precomputed verifier. Initial literal ALTER ROLE commands also appeared in query
statistics. Those synthetic test passwords were replaced using bound,
transaction-local values and a fixed top-level DO block after verifying
track=top, log_statement=none and log_min_error_statement=panic. Only matching
prior utility records for these roles/database/installer were reset, not global
statistics. Each active password was checked by bound-value search: zero query-text
matches. No passwords or connection strings are included in committed evidence.
This narrow observation is not a blanket guarantee about provider internal logs.

Neon terminates TLS at its proxy, so backend pg_stat_ssl reports false. The actual
client TLSSocket reports encrypted=true and authorized=true with verify-full.
Backend SSL state alone is not an appropriate client transport test here.

Primary references consulted: [roles](https://neon.com/docs/manage/roles),
[pooling](https://neon.com/docs/connect/connection-pooling),
[query statistics](https://neon.com/docs/introduction/monitor-query-performance),
[secure connections](https://neon.com/docs/connect/connect-securely).

## Verification and preserved evidence

- [Provider results](evidence/neon-session-8/verification.json): 16 passing checks,
  table/migration counts, TLS fields, role properties and pool observations.
- [Final target checks](evidence/neon-session-8/target-final-check.json): baseline
  table count, Free plan, region and default compute limits from read-only MCP calls.
- [Initial failure](evidence/neon-session-8/initial-migration-failure.json) preserves
  the original ownership failure.
- [Local integration log](evidence/neon-session-8/local-owner-integration.log):
  21 passing tests with the strengthened installer; critical scoped coverage
  98.34% lines and 96.51% branches. This is not whole-product coverage.
- Final `format:check`, zero-warning `lint` and `typecheck` passed after these
  changes. Earlier unit/build/browser/HTTP/recovery evidence remains historical
  and applicable to unchanged app code; no fresh web build was claimed or run
  against the user's active `.next` directory.

The verification utility is `scripts/verify-neon.ts`; it refuses mismatched
project/branch/database targets and the baseline. It creates only scoped synthetic
fixtures and rotates only this verification environment's role credentials on
rerun. Its private config is ignored `.local/neon-s08-verification.json` (0600).
The public manifest `infra/neon-verification.json` has identifiers, no secrets.
Resources remain available for review under Free; no automatic deletion occurred.

## Remaining release gates

The readiness endpoint remains 503. Physical TV/manual accessibility review,
Google OAuth/real email integration, remote CI, VPS/container validation,
deployment worker/stream hardening and external backup/recovery remain open.
This evidence validates provider database behavior, not a production application
rollout or all S08 acceptance. No v0.2 gameplay work started.
