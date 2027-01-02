# Ruqio engineering instructions

Follow latest confirmed decisions and superseding ADRs, then PRD, technical spec, UI spec, backlog, prototype. Source snapshots are condensed historical records; do not treat missing details as permission to invent rules. Reconcile before affected implementation.

- Strict TypeScript, pnpm, modular monolith, 22 existing domain modules. Public module contracts only; cross-domain transactions in src/server/workflows. No speculative tables or new modules.
- Parent, child, device and admin actor contexts must be verified separately. Never trust client family IDs. PostgreSQL FORCE RLS, composite tenant FKs and non-owner runtime roles require real database tests.
- Canonical occurrences, immutable submission snapshots, atomic approval and ledger, reservations, permanent growth, idempotency. Never award optimistically or allow negative available stars. No direct wallet edits.
- Enforce entitlements from first resource creation. No child upsell, advertising, religious scoring, paid gameplay advantage or conditional basic needs.
- Use centralized tokens, shared components, en-MY/ms-MY, accessible semantics, 44/56/64px targets, TV 5% safe area and 5px focus. Preserve essential content across reading modes. Real-world activity first.
- Private evidence, minimal child data, no secrets in repository, no production deployment or paid activation without explicit authorization.
- Tests and evidence before done; distinguish approved, proposed, implemented and verified. Critical branch coverage 90%, overall line 70% targets. Record blockers and ADRs. No claims of TV compatibility without physical evidence.
- This starter exposes only public synthetic preview shells. Never add protected data to them before actor authorization is implemented.

## S02 handoff

Read docs/README.md and docs/source-gaps.md before work. Numbered documents are reconstructed summaries; source snapshots are historical, not authority over later decisions. Registry tasks are Draft, not ready or done. Never invent missing historical ADRs, acceptance IDs or schema details. Record new decisions with distinct IDs and source references. Resolve significant conflicts before affected code; routine choices may proceed with documented rationale. Start with CODEX-START.md.

## Current local execution

Read docs/verification-session-8.md, docs/architecture-session-8.md,
docs/registries/gaps.csv and docs/decisions/ENG-*.md for current work. Historical
S01/S02 records are preserved. Use scripts/pnpm-local on this machine to avoid
its default Node 18 selection. Do not treat engineering candidates or another
chat's assistant suggestions as new user authorization or historical approval.

## S02.1 supplement

Read docs/handoff-s02.1/README.md and its stage/data/API/acceptance registries.
This supplement is additive reference material. Preserve C/R/P/M distinctions;
record reviewed physical mappings and contract choices in new ENG decisions.
See current verification and gap records for local implementation status.

Current S02.1 implementation status is docs/verification-session-8-s02.1.md.
Preserve local/test API gates, private configuration and separate admin proof.
Read ENG-003–005 and docs/foundation-api.md before changing database/auth contracts.
Do not mistake passing foundation tests for a completed v0.1 gate or start v0.2
without resolving the documented release gate. No real admin grants are seeded.

## Original Claude MVP visual reference

Read docs/design/CLAUDE-MVP-DESIGN-REFERENCE.md and its companion design backlog
before affected UI work. The unchanged original is under
docs/references/claude-mvp/original/. It supports visual and interaction direction;
approved specifications and confirmed decisions remain authoritative for behavior,
security and release scope. Preserve playful child presentation and clear parent
workflows. Do not copy localStorage persistence, client award logic, mock identity
or unguarded parent approval. Follow existing S08 gates and task release sequencing.

## Latest verification checkpoints

Read docs/verification-neon-session-8.md, docs/verification-design-session-8.md and
docs/verification-ci-session-8.md for the latest provider, visual and Linux/container
evidence. ENG-006–009 record new implementation decisions. Earlier checkpoint
counts are historical. Tests use disposable databases; drain all pg client sockets
before stopping an owned cluster and report asynchronous failures without raw
connection objects. Git origin is the user-supplied AliffAzmi/ruqio repository;
push normally without force and preserve remote work. No production authorization
is implied by a green CI run.

The actual VPS audit is recorded in docs/verification-vps-session-8.md / ENG-010.
Keep host-specific evidence under ignored .local/vps-audit. TK-022 is complete;
GAP-015 blocks deploying to the audited shared host. infra/staging is a reviewable
isolated preview candidate, not an authorization to install packages, change
networking, upgrade the OS or restart unrelated services on that host.

Latest user authorization supersedes the staging-first hosting choice: use the
existing VPS directly at ruqio.aliffazmi.com; staging is deferred. See ENG-011.
Prepare/verify an isolated nonroot foundation deployment while preserving other
sites and host/global runtimes. Current account APIs stay gated until real external
identity is verified. Finish hostname/deployment, then Google sign-in; other
blockers are on hold, not resolved. Host lifecycle risks and S08 evidence remain
explicit; user authorization is not proof that they are remediated.

Actual direct-host checkpoint: docs/verification-production-foundation-session-8.md.
The synthetic preview is deployed; external auth remains closed. Preserve the
Ruqio-only TLS/renewal configuration and do not claim hard memory enforcement
on this host. Remaining host/recovery risks are deferred, not resolved.

Google identity slice: read ENG-012 and docs/verification-google-auth-session-8.md.
Keep external identity opt-in separate from getRuntime application gates. Only
reviewed Google/session/logout auth endpoints may open; no extra scopes or client
tokens, password transport fallback, provider-token retention or real admin grants.
Testing consent audience is not a broad OAuth app launch.

## Local product UI review — latest user instruction

Develop and test locally on a feature branch. Do not push to main or deploy until
user review/checking is complete and publishing is explicitly requested. The user
has now accepted the landing page and explicitly authorized its push/deployment.
Publish only that approved slice. Continue parent-page work locally, show a working
preview, and wait for acceptance before pushing/deploying parent work; TV/child
follows later. Keep approved specifications and Claude visual
reference authoritative. Do not replace local credentials or use production data.

## Product design and business discipline

The user expects senior engineering and business judgment. The latest explicit
logo instruction is Blooming Seed with two leaves, paired with lowercase ruqio.
Use public/brand/blooming-seed.svg through the shared Wordmark; do not remove the
mark or substitute generic icon-library leaves or punctuation. Keep its geometry
and colours consistent across placements. The current vector interpretation is
for local review, not trademark/production asset approval.

Kinderly (https://kinderly.my/) is the user's preferred local reference for button
hierarchy, spacing and layout. UrusFamily is the verified direct Malaysian family
app reference. Study principles; copy no wording, assets, page structure, claims
or business rules. Keep rounded functional actions where useful, but avoid badge
pills, decorative icon clusters, fake app chrome and clutter. Illustrated activity
cards are explicitly requested in the latest feedback; use them with purpose,
not as a repeated decorative layout throughout the page.
Use open sections, clear parent value, specific family situations and honest
availability. Landing review is accepted; parent-page work is now authorized locally.

Latest landing revision: keep the desktop menu fixed with anchor offsets. Use an
original soft 3D family scene and a consistent matching illustration set for the
reading/helping/caring cards. Preserve the two-leaf Wordmark. Cards may lift on
hover, but content must work by keyboard/touch and respect reduced motion.
See docs/evidence/landing-graphics for asset provenance and prompts; these are
landing-approved assets. Publishing the landing is authorized; parent changes
remain local until separate review and publishing authorization.
