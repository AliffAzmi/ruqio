# Infrastructure evidence

`neon-verification.json` identifies the synthetic-only Free PostgreSQL project and
isolated child branch used for Session 8 provider verification. It contains no
credentials. `.env.local` and the local launcher remain configured for localhost.
See `docs/verification-neon-session-8.md` for evidence and remaining release gates.

Docker/Compose image build and restricted preview smoke passed on GitHub's Linux
runner; this Mac's Docker CLI still exits with SIGKILL. See
`docs/verification-ci-session-8.md`. No staging or production deployment is claimed.
VPS audit, external recovery, worker hardening and physical TV review remain
separate gates. No paid resource or production deployment is authorized here.
