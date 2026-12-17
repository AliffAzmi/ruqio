# Ruqio — S01 starter

Little deeds. Big growth. A source scaffold, not a playable or deployable MVP.

## Local setup

Use Node 22 (supported LTS line at scaffold time), Git and network access to npm. Review dependency versions and security advisories before installing. From this directory:

```sh
corepack enable
corepack prepare pnpm@10.12.4 --activate
pnpm install --no-frozen-lockfile
pnpm exec prettier --write src tests messages *.ts *.mjs *.json
pnpm check
pnpm exec playwright install chromium
pnpm test:e2e
pnpm dev
```

Open http://localhost:3000. Routes /parent, /kid, /tv and /admin are public, synthetic engineering previews only. No account or child data exists. Do not deploy. The readiness endpoint intentionally returns 503.

Commit the generated pnpm-lock.yaml after review; CI deliberately requires a frozen lockfile and will fail until it exists. Then use `pnpm install --frozen-lockfile`. No lockfile is fabricated. If Corepack is unavailable, install the specified pnpm version through your approved local tooling.

`node --test tests/*.test.mjs` runs dependency-free structural checks. See docs/verification-s01.md for actual results, docs/README.md for source coverage, and AGENTS.md before coding. S02 documentation reconciliation is next; no production changes are authorized.

## Codex handoff (S02)
See [CODEX-START.md](CODEX-START.md) and [documentation index](docs/README.md). Source gaps are explicit; no new feature implementation.
