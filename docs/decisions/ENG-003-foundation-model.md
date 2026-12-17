# ENG-003 — Reviewed foundation mapping and bootstrap authorization

2026-12-17. Engineering decision under current implementation authorization.
Sources: S02.1 stages S05/S06; data-model Foundation relationship contract;
entities.csv v0.1; API foundation endpoints; SUP-AC-03–09; numbered 04/13.
Names and columns below are new physical choices, not historical approvals.

Implement only auth library schema plus family, membership, child/preferences,
zero wallet, zero mascot, initial Free access, idempotency and outbox foundation.
Use app UUIDv7 IDs; auth IDs follow generated Better Auth configuration. Global
starter avatar identifiers in local fixtures are explicitly synthetic, with no
production content/publication claim. Preserve minimal child age bands and locales.

Separate auth/app/worker/admin/backup/migrator roles; runtime roles nonowner,
NOBYPASSRLS. Only the auth role accesses global credential tables. The application
role receives a verified parent ID in a transaction-local setting; database
membership policies derive tenant authorization, in addition to family context.
No HTTP familyId is accepted. Session and membership are looked up afresh.

Family bootstrap is a narrowly scoped SECURITY DEFINER function: it requires a
verified auth user matching transaction-local parent identity, locks that identity
for one-family concurrency, creates the family/owner/Free policy atomically and
returns its ID. It has a fixed search_path and no dynamic SQL; PUBLIC execution
is revoked. Use a distinct NOLOGIN bootstrap owner that owns only foundation
objects, with FORCE RLS policies limiting its inserts to the current new family.
Do not grant app credential-table access or BYPASSRLS to solve bootstrap.

One-family parent uniqueness is enforced in SQL. Exactly-one-owner uses a family
owner identity plus a deferred composite FK to an owner membership, not just a
partial unique index. Child creation locks family before quota and initializes
profile/preferences/wallet/Tuni atomically. Wallet stays zero in foundation; no
balance-editing gameplay API. Parent actor credentials never appear in transport
idempotency results. Fresh session validation precedes idempotency replay.

Application operations are local/test only until database/auth/email and security
configuration is verified; synthetic public previews remain separate. External
email, Google OAuth, admin provisioning and physical devices are not fabricated.
Use a local private mail sink in local/test only; fail closed elsewhere until an
actual email transport exists. Never log verification links or tokens.
