# Infrastructure evidence

`neon-verification.json` identifies the synthetic-only Free PostgreSQL project and
isolated child branch used for Session 8 provider verification. It contains no
credentials. `.env.local` and the local launcher remain configured for localhost.
See `docs/verification-neon-session-8.md` for evidence and remaining release gates.

Docker/Compose sources at repository root are prepared but unbuilt: this machine's
Docker CLI exits with SIGKILL. No staging or production deployment is claimed.
VPS audit, external recovery, worker hardening and physical TV review remain
separate gates. No paid resource or production deployment is authorized here.
