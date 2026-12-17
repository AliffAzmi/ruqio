# Local engineering scripts

Use `pnpm-local` on this machine for the isolated Node 22.24.0/pnpm 10.12.4
toolchain. `dev-local.ts` owns the private embedded database, migration startup,
projection loop and Next dev process. Keep credentials under ignored `.local`.
Do not stop another user's dev process or rebuild its `.next` during verification.

`test-platform.ts` runs synthetic HTTP/auth/family/realtime checks against its own
test server/database. `test-rls-probe` is an isolated PostgreSQL permission probe.
`generate-openapi.ts` generates the implemented foundation mutation contract subset.

`verify-neon.ts` is scoped to the synthetic Free project/child branch in
`infra/neon-verification.json`, with separate private configuration. It installs
canonical migrations, rotates only verification role passwords and exercises
pooled tenant isolation. It is not a production bootstrap/deployment command.
See `docs/verification-neon-session-8.md` before reuse; never print its private
configuration or substitute a production target.

`test-container.mjs` verifies the synthetic preview image against fixed runner
loopback port 3110. GitHub CI builds/runs/removes the restricted temporary image
container without a registry push or deployment. See
`docs/verification-ci-session-8.md` for evidence and limits.
