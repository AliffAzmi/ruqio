# S03 architecture and foundation execution plan

Historical execution plan. Current actor/API implementation, provider and visual
verification are documented in verification-session-8-s02.1.md,
verification-neon-session-8.md, verification-design-session-8.md and
verification-ci-session-8.md. Statements below about missing actor resolvers or
unimplemented foundations describe the earlier planning checkpoint.

Source: numbered technical specifications 04–07, security specification 13,
AGENTS.md, Session 7 snapshot and ENG-001. This records current engineering
choices; it does not recreate missing historical ADRs.

## Boundaries and routes

Preserve all 22 domain module directories. Public contracts use index.ts,
server.ts or contracts/index.ts. ESLint resolves alias and relative imports,
re-exports, literal dynamic imports and require calls; cross-module deep imports
fail verification. Computed imports must not be used to circumvent boundaries.
Runtime server/client enforcement will accompany actual module implementations.
Cross-domain transactions belong in src/server/workflows, never UI components.

Keep public, parent, child, TV and admin surface roots. Existing roots remain
synthetic previews. Do not imply route names provide authentication. Introduce
protected route groups only with verified actor resolution and authorization.
No user-supplied family ID becomes tenant authority. No actor resolver exists yet.

## Shared foundation

- src/contracts: schema-validated API envelopes, server-generated request IDs.
- src/server/config: declared, validated environment configuration, redacted errors.
- components/foundation: semantic controls; components/experience: TV harness.
- styles/globals.css: shared brand, spacing, radius and interaction tokens.
- next-intl with English and Malay messages, explicit selected locale, English fallback.
- Health liveness is public and minimal; readiness remains 503 until foundations
  are implemented and dependencies can be verified. All health responses no-store.
- Dedicated loopback port 3108 for production-build browser tests; never reuse
  unrelated development servers. CI uses the same build/runtime path.

## S05/S06 sequencing

Before a real migration: reconcile family/membership/child logical fields, unique
owner and one-family constraints, role permissions, account deletion implications,
Better Auth schema, wallet/Tuni initialization and initial Free entitlements.
Record ordinary physical modeling choices under new ENG decisions, with sources.
Do not generate a speculative whole-product schema from historical prototypes.

Prototype RLS and transaction-local context independently in a disposable schema.
Then use separate migrator/auth/app/worker/admin/backup roles, composite tenant
foreign keys, FORCE RLS and non-owner NOBYPASSRLS runtime roles. Verify both local
PostgreSQL and actual Neon pool semantics before claiming that spike complete.

Use a transaction wrapper that receives verified actor context, sets context
locally, locks in documented order and rolls back all effects on failure. Persist
idempotency request hash and result in the same transaction as domain effects;
never persist/replay credentials. Seven-day transport records do not replace
permanent domain uniqueness. Exact contracts are still affected by source gaps.

Only after those gates integrate parent auth, family creation and child creation
with atomic entitlements/wallet/Tuni defaults and cross-tenant/actor tests.
No real account data may be placed into public preview components.

## S07/S08 verification

Current remote harness is a browser keyboard prototype; investigate Norigin before
full navigation. Test actual Samsung/LG/Android TV separately. SSE/polling and
worker spikes require actor-scoped data, durable outbox/receipts, revocation,
reconnect reconciliation and no database connection per viewer. Keep protected
streams disabled until actor authorization exists. No simulated passing evidence.

Run lint, import-boundary, type, unit/coverage, build, Chromium/localization/axe and
real PostgreSQL probe tests. Release readiness additionally needs auth/family
integration, DB concurrency, physical device, recovery and infrastructure evidence.
Do not describe successful scaffold tests as v0.1 release completion.
