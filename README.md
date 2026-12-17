# Ruqio

Little deeds. Big growth.

A local engineering foundation for the Malaysia-first family growth platform.
The current routes are public synthetic previews. Authentication, real family data,
gameplay and external services are not implemented. Readiness deliberately returns
503. No production deployment is configured or authorized.

## Current local setup

The handoff has been extracted, Git initialized and an original baseline committed.
Node 22.24.0 and pnpm 10.12.4 are installed inside ignored `.tools/bootstrap`.
Use `scripts/pnpm-local` to select those versions without changing global tools.
A real `pnpm-lock.yaml` and exact direct dependency pins are committed with source.
The ignored `.env.local` contains only `RUQIO_ENV=local`; no credentials are needed.

Development: `scripts/pnpm-local dev`, then http://localhost:3000.
Verification: `scripts/pnpm-local check`, followed by `scripts/pnpm-local test:e2e`.
The browser suite uses the built application on loopback port 3108 and does not
reuse existing servers. Build before running it. It includes localization,
mobile reflow, remote keyboard and automated accessibility checks.

For a new checkout with supported Node 22.24.0 and pnpm 10.12.4 already available,
run `pnpm install --frozen-lockfile`. The optional local bootstrap used here is
`npm install --prefix .tools/bootstrap pnpm@10.12.4 node@22.24.0`. No global
installation, paid service or production credentials are required.

## Database feasibility

`RUQIO_POSTGRES_BIN=/path/to/postgres/bin scripts/test-rls-probe` starts a fresh
socket-only synthetic PostgreSQL cluster, runs tenant isolation assertions and
removes the cluster afterward. It accepts no database URL and cannot target an
existing database. Local evidence currently used installed PostgreSQL 14.15;
this is a feasibility result only, not a supported deployment recommendation.
CI defines the same SQL probe against PostgreSQL 17; remote CI has not yet run.
Actual Neon pooling and authenticated application isolation remain outstanding.

## Project records

Start with [AGENTS.md](AGENTS.md) and the [documentation index](docs/README.md).
Current [execution evidence](docs/verification-session-8.md),
[architecture plan](docs/architecture-session-8.md),
[engineering decisions](docs/decisions/ENG-001-session-8-scope.md) and
[gap register](docs/registries/gaps.csv) distinguish implementation from proposals
and incomplete verification. Historical S01/S02 evidence remains unchanged.

No claim of physical TV compatibility, full WCAG conformance, complete tenant
security or v0.1 readiness is made by the preview browser tests.
