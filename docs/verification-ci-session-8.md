# Session 8 — GitHub and container verification

2026-12-17. Remote supplied explicitly by the user:
[AliffAzmi/ruqio](https://github.com/AliffAzmi/ruqio). `origin` uses its HTTPS URL;
local main tracks origin/main. Initial refs were empty. Verified write access,
scanned known private local/Neon credential bytes across existing Git history and
current tracked candidates, then pushed without force or changing repository
visibility/settings. No real service credentials are in CI configuration.

## Evidence and outcomes

- [Initial clean checkout run](https://github.com/AliffAzmi/ruqio/actions/runs/50041910031),
  source `f6988b1`: successful frozen install, formatting/lint/types/unit coverage,
  optimized Next/worker build, 21 PostgreSQL tests, 19 browser tests and real HTTP
  platform smoke. This resolved the original no-remote-CI evidence gap.
- [Container workflow run](https://github.com/AliffAzmi/ruqio/actions/runs/50042242907),
  source `712131e`: container job passed, while integration teardown emitted an
  unexpected 57P01 after its 21 assertions passed. This run is recorded as failed,
  not hidden by the preceding green run.
- Socket-drain correction `e89f5de` awaits every public client end event before
  stopping the owned cluster. Unexpected asynchronous failures remain fatal with
  sanitized diagnostics. Local integration now has 23 passing tests, including
  outstanding-lease drain and intentional backend-disconnect regressions.
- [Fix verification run](https://github.com/AliffAzmi/ruqio/actions/runs/50043045323)
  tests source `e89f5de`: **both verify and container jobs passed**. Frozen install,
  check/build, all 23 database tests, 19 browser tests and live HTTP checks passed.
  Final job/step results are preserved in the evidence directory.

See [ENG-009](decisions/ENG-009-fixture-socket-drain.md) for the reproduced lifecycle
cause. The original raw CI reporter object contained an inactive disposable
loopback-cluster password; it was not a local/Neon credential. Raw failed logs were
not copied into the repository. Sanitized failure summary and job/step metadata
preserve the failure honestly without reproducing driver connection objects.

## Container scope

The GitHub-hosted Ubuntu job validates Compose, builds the image locally on the
runner and runs it as node (nonzero UID), with read-only root filesystem, /tmp
tmpfs, all capabilities dropped and no-new-privileges. It publishes only a runner
loopback test port, then removes the temporary container. No registry image push,
staging environment, VPS access, paid activation or production deployment occurs.

`scripts/test-container.mjs` targets fixed loopback port 3110 and checks live=200,
readiness=503, unavailable preview auth/data APIs=503, dev gallery=404, synthetic
shells=200 with security headers and local font WOFF2 signatures. Its startup wait
is bounded. No account or database credentials are needed by this preview image.

This proves the current preview image builds and starts under the tested Linux
runner. It does not prove physical TV support, all CPU architectures, production
worker/reverse-proxy behavior or a deployment connected to real services. The
Mac Docker CLI still exits with SIGKILL; no global repair was attempted.

## Release gate

Readiness remains 503. Hardware/manual accessibility, real email/Google integration,
reviewed production content/art, VPS/staging access, external recovery and platform
operational hardening remain open. S08 has no release sign-off and v0.2 gameplay
has not begun. Current package states are in `registries/tasks.csv`; earlier
checkpoint reports retain their original counts/evidence.

Evidence: [GitHub run metadata and fixture proof](evidence/github-session-8/).
Workflow action runtime deprecation annotations are nonblocking maintenance notes;
the actual application toolchain is the pinned Node 22.24.0/pnpm 10.12.4. Upgrading
workflow action versions should be a separately verified maintenance change.
