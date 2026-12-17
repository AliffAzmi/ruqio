# ENG-009 — Disposable database socket lifecycle

2026-12-17. Actual Linux CI run 50042242907 exposed an intermittent teardown
failure after 21 passing integration assertions. SQLSTATE 57P01 was emitted while
the disposable PostgreSQL cluster stopped. The preceding clean CI run passed.

Installed pg-pool 3.14.0 removes clients from its internal list before asynchronous
client.end callbacks finish. pool.end can therefore resolve before every socket
has emitted its end event. Immediately signalling the owned PostgreSQL process
can race with those sockets. This is a test fixture lifecycle defect, not evidence
that tenant assertions failed or that the user's dev database was stopped.

Track public client end events from connection creation and drain them after
pool.end before stopping the owned cluster. Capture pool/client asynchronous
failures by sanitized SQLSTATE and fail fixture teardown on unexpected failures;
do not globally suppress errors. Raw pg error objects may include client/password
fields and must not be handed to the reporter. The failed public CI serialization
contained only a disposable loopback test-cluster credential; that cluster was
stopped and removed. No active local/Neon credentials were used by CI.

Add real PostgreSQL regressions for closing with an outstanding lease and for an
intentional idle-backend termination: shutdown must see zero open clients, and
unexpected failure must still fail with a sanitized 57P01 diagnostic. Do not rely
on retries or a sleep to hide the race. Local result: all 23 tests pass, critical
scoped coverage remains 96.51% branches / 98.34% lines. Linux rerun is required.
