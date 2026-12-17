# ENG-004 — Local realtime and worker feasibility

2026-12-17. Sources: S02.1 S07; API realtime/outbox conventions;
entities.csv ops.realtime_event; SUP-AC-11/22. New implementation choice.

Move the candidate realtime_event projection into the foundation spike because
S07 exposes authenticated invalidations. One event per outbox ID, atomic receipt
and projection in a database transaction. A crash before commit leaves neither;
a crash after commit permits a duplicate poll with no duplicate projection.
No external delivery occurs inside this transaction. No scheduler or pg-boss
production recommendation is implied by this narrow polling worker spike.

Only verified parent sessions can read local/test invalidations. Family scope is
re-derived from membership, and rows are FORCE RLS protected. Stream holds no
permanent DB connection; temporary reads use the pool. Replay is limited to 24h
and 200 rows, with sync.required for unavailable cursors/overflow. Heartbeat 25s,
auth recheck 60s. The fallback GET is read-only. Session stream limit is in-process
for this prototype; multi-instance enforcement and full failure handling remain
release gates. Child/device streams await their own verified actor contexts.

External-environment auth/API routes fail closed until a production email and
secret/configuration strategy is integrated. Local mail is stored privately under
ignored .local only. This enables synthetic verification without any email service,
Google credentials, paid activation or access to a production database.
