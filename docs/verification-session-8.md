# Session 8 — local execution record

Date: 2026-12-17. Workspace: ~/Documents/aliff-works/ruqio.
This is the current execution log. Historical S01/S02 evidence remains unchanged.

## Intake

- Validated all 159 ZIP entries: relative ruqio/ paths only, no traversal,
  symlinks, duplicate entries or existing destination. ZIP CRC validation passed.
- Source SHA-256: f6041daee33b8a4058a1abe534f9d849b3a76f85925c95492ec576cf6a9e728d.
- Extracted in a fresh staging directory, then moved into the absent destination.
- Initialized Git main and committed untouched handoff as e26ce6a.
- Read AGENTS.md, CODEX-START.md, all 15 numbered specifications, registries,
  historical specification and Session 7 snapshot. Preserved source files.
- Confirmed historical PRD files 01–03 match numbered files byte-for-byte.
- Read the Ruqio planning and handoff conversations through the read-only desktop
  chat-history connector. No messages were sent to other chats.

## Stage definitions recovered from current planning chat

Source: Project Information Review, thread 6b1fccb1-01f4-83ec-81e6-ff29df9323ce,
turn 0dd6c2bf-ae19-4202-975c-3c64e34883f9, assistant-provided summary. These
are planning context, not proof of recovered historical approval. The user has
requested an additive S02.1 supplement in that chat; it was being prepared.

| Stage | Available description | Current status |
| --- | --- | --- |
| S01 | Starter verification | Verified: frozen install, format/lint/types/unit coverage/build and Chromium pass |
| S02 | Specification reconciliation | Summaries and planning chat read; S02.1 ZIP not locally available |
| S03 | Application architecture, 22 modules, shared infrastructure, route/import boundaries | Implemented bootstrap boundaries and shared infrastructure; authenticated routes await S06 |
| S04 | Tokens, components, responsive/TV foundations, EN/BM | Preview foundation verified; production components/content/assets incomplete |
| S05 | Drizzle/PostgreSQL, roles, isolation, transactions, idempotency | Domain schema blocked; independent feasibility work allowed |
| S06 | Better Auth, actors, family/child, entitlements, wallet/Tuni initialization | Await reconciled auth/family contracts and S05 |
| S07 | SSE/polling, workers, navigation, physical TV, deployment assumptions | Browser foundations possible; physical/remote infrastructure evidence outstanding |
| S08 | Tests, defects, evidence, v0.1 readiness | Applicable local foundation checks pass; v0.1 NOT ready |

## Environment and dependencies

- macOS 14.7.6 arm64; Git 2.39.3. Login shell Node 18.20.7/pnpm 11.25.0 mismatch.
- Installed isolated Node 22.24.0/pnpm 10.12.4 under ignored .tools/bootstrap.
- scripts/pnpm-local selects and verifies those versions without global changes.
- Sandbox registry access failed ENOTFOUND; authorized network escalation succeeded.
- Real pnpm lockfile generated. Direct packages pinned to installed exact versions.
- Next 15.5.31/React 19.3.1 installed within original architecture.
- Initial audit found 9 advisories: PostCSS, Vitest/mocker, tinypool, including
  critical tinypool findings. Updated Vitest to 4.1.12; pinned overrides PostCSS
  8.5.35 and tinypool 2.1.2. Subsequent registry audit: 0 vulnerabilities.
- Native build scripts allowlisted only for oxide/esbuild/sharp.
- ESLint 9 is registry-deprecated; tooling upgrade review remains separate from
  runtime security. No audit findings presently reported for it.

## Commands and results

| Command | Result |
| --- | --- |
| Node structural tests on original handoff | 4/4 pass |
| Initial pnpm check | Pass; 2 lint warnings fixed afterward |
| Initial dependency audit | Failed: 9 advisories, remediated |
| Post-remediation audit | Pass: 0 known vulnerabilities |
| Offline frozen install | Pass: real lockfile and cached artifacts reproduce install |
| Final pnpm check | Pass: 5 structural/boundary test entries, format, zero-warning lint, types, 12 unit tests, build |
| Foundation unit coverage | 100% lines/branches/functions of 3 explicitly scoped helper files (10 instrumented lines, 4 branches); not whole-product/domain coverage |
| Chromium production-build suite | Pass: 10 tests, including all routes, EN/BM persistence/fallback, health, 320px reflow, keyboard TV harness and axe scans |
| Local PostgreSQL 14.15 probe | Pass: missing/other tenant reads, cross-tenant writes, composite FK, FORCE owner, commit/rollback context reset |
| Git diff whitespace check | Pass |
| GitHub CI / PostgreSQL 17 CI service | Configured; NOT RUN remotely |
| Neon pooling / physical TV / auth integration / restore | NOT VERIFIED |

No external credentials, live family data, paid services, payment activation,
production access or deployment used. Browser tests do not establish physical TV
compatibility, full accessibility, actual Neon pool isolation or release readiness.

## Defects resolved

- Default shell chose unsupported Node 18; project-local toolchain prevents it.
- Initial dependency tree had 9 known advisories; patched and audit now zero.
- A server-action form reset left the locale selector showing English after Malay
  translation. Keying the form by resolved locale fixes reset/remount behavior;
  browser regression tests now pass for persistence and invalid-cookie fallback.
- Added target sizes and inherited control fonts for child/TV surfaces.
- Removed lint warnings; lint now enforces zero warnings.
- Limited TypeScript's source globs to project files, excluding local tools/caches.

## Limits and current blockers

The S02.1 supplement was completed in the planning chat. Its link uses that chat's
sandbox filesystem, which this host cannot read through the chat-history connector.
No local copy was found in Downloads or the workspace during the final inspection.
The supplement must be made available locally before its schema/API proposals can
be reviewed and merged; no manual extraction/configuration is needed from the user.

The recovered stage descriptions are assistant-authored planning context, not
independent historical approval evidence. Actual local PostgreSQL is 14.15 and is
not recommended for deployment; this probe used synthetic throwaway data only.
CI specifies PostgreSQL 17 but has not run. RLS variables do not authenticate an
actor; the probe is not proof of application security. Better Auth, real application
schema/migrations, idempotency persistence, outbox/worker and protected streams
remain unimplemented. Do not mark those tasks Done from the probe or scaffolding.

## Cleanup

Moved both supplied ZIPs into sibling ../ruqio-handoffs, preserving exact bytes and
checksums. Moved the obsolete initial inspection report into docs/evidence and
marked it superseded. Removed only disposable probe clusters and extraction staging.
No unrelated workspace files, Downloads originals or global tool settings changed.
The preview process used for evidence was stopped after capture.

## Visual inspection

Captured and inspected docs/evidence/tv-preview.png at 1280×720. Synthetic content
fits the viewport, with readable text, 5% safe margins, 64px controls and a visible
gold/dark focus indicator. This is browser evidence only. Local preview server
and Chromium were stopped after capture.
