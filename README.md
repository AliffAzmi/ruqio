# Ruqio

Little deeds. Big growth.

The S02/S02.1 handoffs are integrated and the local Session 8 foundation is
implemented and tested. This is an engineering preview, not a first playable or
release-ready product. Parent/child/TV/admin preview pages remain public synthetic
shells; real local authentication and family operations use protected APIs.
Readiness deliberately remains 503. No production deployment is authorized.

## Local setup already performed

Project-local Node 22.24.0/pnpm 10.12.4, audited exact dependencies, a real lockfile,
PostgreSQL 17.12 and 20 foundation tables are installed. The canonical schema now
has seven migrations, verified locally and on an isolated Neon branch. The active
local dev database originally applied six; the launcher applies outstanding
migrations on its next restart. No real accounts or admin grants are seeded.
Local development needs no external service credentials.

`scripts/pnpm-local dev` starts the private local database, applies reviewed
migrations, runs the outbox projection and starts Next on http://127.0.0.1:3000.
Local credentials are generated in ignored .local/runtime.json with mode 0600;
verification mail stays under private .local. Ctrl-C shutdown was verified in a
temporary copy. Global shell profiles and installed system tools were not changed.

`scripts/pnpm-local check` runs structural/boundary, formatting, lint, types, unit
coverage, web build and standalone worker compilation. `test:integration` uses
fresh real PostgreSQL clusters for tenancy/concurrency/MFA/encrypted recovery;
`test:e2e` runs Chromium/axe on the built app; `test:platform` tests actual HTTP
registration/verification/family/child/security/SSE/logout. Build before browser
checks. The `worker` command runs the compiled restricted local projection worker.
Tests and the launcher use loopback and synthetic data only.

For a new checkout with supported Node/pnpm, use pnpm install --frozen-lockfile.
The optional isolated bootstrap used here is npm install --prefix .tools/bootstrap
pnpm@10.12.4 node@22.24.0. These commands are reference documentation; the setup
and verification above were executed by the agent.

## Current evidence and limits

See [Session 8 checkpoint](docs/verification-session-8-s02.1.md),
[Neon verification](docs/verification-neon-session-8.md),
[shared design foundation](docs/verification-design-session-8.md),
[foundation contracts](docs/foundation-api.md), [task register](docs/registries/tasks.csv)
and [gap register](docs/registries/gaps.csv). Start with AGENTS.md and docs/README.md.
Original archives remain in sibling ../ruqio-handoffs; code/history were preserved.

Local verified email/password and separate TOTP admin proof are implemented.
Actual Neon roles, RLS, TLS and pooled reuse passed 16 checks on a synthetic Free
branch. Read-only VPS access/audit is complete; the actual shared host is not
deployment-ready. Google OAuth, real email transport, physical TV/manual
accessibility and external recovery remain unverified. No real admin provisioner
or private admin operations are exposed. Child/device auth and gameplay await v0.2.

Dockerfile/Compose build and restricted nonroot/read-only preview smoke passed on
GitHub's Linux runner. Docker still receives SIGKILL on this Mac; no local repair
or external deployment is claimed. npm audit zero findings is not a binary or
compliance certification. The encrypted recovery helper is a foundation drill,
not a production backup/PITR/retention/deletion-replay system.

Git remote: [AliffAzmi/ruqio](https://github.com/AliffAzmi/ruqio), configured from
the user's supplied URL. Shared visual components follow the preserved Claude MVP
reference; gameplay and protected data remain outside the public synthetic shells.

[Clean Linux CI and container verification](docs/verification-ci-session-8.md)
passed for source commit e89f5de, including 23 PostgreSQL tests, 19 browser tests,
optimized build and live HTTP checks. Readiness still remains 503.

[VPS audit disposition](docs/verification-vps-session-8.md) is recorded with raw
host details kept private. An isolated preview plan is prepared locally; no host
changes or deployment occurred.
