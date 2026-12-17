# Reviewed local migrations

Six migrations under migrations/ create the reviewed 20-table foundation and its
role/RLS/owner/realtime/admin constraints. Schema definitions are in src/db/schema.
Better Auth schema was generated with auth@1.7.30 and its two-factor/database-rate
plugins, then adapted to the auth namespace and timestamptz. Namespaces and bigint
SQL defaults were explicitly verified after generator issues were corrected.

New databases are exercised by the disposable PostgreSQL 17 fixture. The local
launcher applies migrations only to its own fixed loopback database. There is no
production URL, schema-push command or deployment migration workflow configured.
New physical changes require source reconciliation and a fresh ENG decision when
semantics change. Keep security SQL alongside generated schema migrations.

Rollback policy: no destructive down migration after user data exists. Use
expand/contract, preserve compatible application reads and ship a forward fix.
The isolated restore drill verifies rebuilding a fresh schema and encrypted
synthetic rows. It is not approval to restore over an existing database. A failed
migration transaction leaves its journal entry unapplied; fix and rerun locally.
Actual Neon migrator privileges and operational rollback remain external gates.
