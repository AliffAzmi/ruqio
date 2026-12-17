# ENG-002 — Isolated, supported toolchain

Date: 2026-12-17. Status: engineering decision; verified locally.
Sources: CODEX-START.md; package.json; actual local environment inspection;
https://nodejs.org/en/blog/release/v22.24.0/;
https://nextjs.org/blog/november-2026-security-release.

The login shell selects Node 18.20.7. Node 22.21.1 is installed, but current Node
22.24.0 is a security release. Use project-local Node 22.24.0 and the specified
pnpm 10.12.4 under ignored .tools/bootstrap. Do not change shell profiles or global
Node/package-manager installations. Pin the Node version file and exact direct
dependency versions after registry resolution and audit. Preserve the existing
Next 15 and React 19 architecture unless security/compatibility evidence requires
an explicitly documented change. Never fabricate a lockfile.

Bootstrap dependencies and package caches remain ignored. Network downloads need
sandbox escalation in this environment; no financial authorization is involved.
Full security status depends on actual dependency audit, not version numbers alone.

## Verified resolution

Node 22.24.0 / pnpm 10.12.4 and exact direct pins installed. Initial audit found
9 advisories. Vitest 4.1.12 and PostCSS 8.5.35/tinypool 2.1.2 overrides resolve
those findings; final audit reports zero known vulnerabilities. Frozen offline
install, formatting, lint, types, coverage, build and 10 Chromium tests pass.
See docs/evidence/dependency-audit.json and verification-session-8.md. Native
package builds are restricted to oxide, esbuild and sharp. ESLint 9 deprecation
is recorded as tooling debt; no associated current audit findings were reported.
