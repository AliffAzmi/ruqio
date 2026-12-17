# ENG-006 — Managed owner bootstrap compatibility

2026-12-17. Sources: Neon provider execution on isolated synthetic verification
branch; Neon roles and pooling documentation; S02.1 S05/SP-03.
https://neon.com/docs/manage/roles
https://neon.com/docs/connect/connection-pooling

Actual canonical migration failed with SQLSTATE 42501: must be able to SET ROLE
ruqio_bootstrap. Neon's privileged database owner has CREATEROLE/BYPASSRLS but is
not a PostgreSQL SUPERUSER. Local superuser migration tests hid this prerequisite.
No production target was used; the failed migration transaction rolled back.

Correct the unreleased bootstrap baseline's installer-only grants: privileged
installer membership in migrator/bootstrap with INHERIT/SET; database/schema CREATE
for the migrator; temporary schema CREATE for the NOLOGIN bootstrap function owner,
revoked immediately after ownership assignment. The audit slice needs the same
migrator schema grant. Runtime roles remain nonowner NOBYPASSRLS; none receive
neon_superuser membership. These are ordinary PostgreSQL grants, not provider-specific
bypass policies or weakened RLS.

This is an explicit pre-release baseline correction. Prior Git commits and local
migration journal entries remain intact. Add 0006 as the forward equivalent for
already-initialized development databases; no data reset, destructive down migration
or edited journal is permitted. Fresh installs get the prerequisite before ownership
assignment; existing installs receive the same final privileges through 0006.

Strengthen every disposable local fixture to install migrations using a non-superuser
CREATEROLE database owner; retain the isolated superuser only for synthetic fault
injection and backup tests. Test the same versioned migrations through a direct Neon
connection, and runtime RLS through restricted-role pooled connections.

Keep .env.local and the running local development session unchanged. Verification
credentials live only in ignored .local/neon-s08-verification.json (0600); public
infra/neon-verification.json contains identifiers/limits but no credentials.
