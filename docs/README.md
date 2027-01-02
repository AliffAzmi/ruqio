# Engineering knowledge base

Read AGENTS.md, source-gaps.md, then numbered documents 01–15. Source snapshots preserve prior files; reconstructed summaries are not exhaustive. Registries are partial and unverified. See CODEX-START.md at repository root.

Current Session 8 records:

- [Execution evidence](verification-session-8.md)
- [Architecture and execution plan](architecture-session-8.md)
- [Source and validation gaps](registries/gaps.csv)
- [Scope reconciliation](decisions/ENG-001-session-8-scope.md)
- [Toolchain decision](decisions/ENG-002-local-toolchain.md)

S02.1 has been safely integrated under docs/handoff-s02.1.
Preserve its reference material and preserve source, lockfile and Git history. Validate proposals before
physical schema implementation. Do not treat an assistant-authored handoff as
proof of historical approval.

S02.1 is now safely integrated: [supplement index](handoff-s02.1/README.md),
[stage contracts](handoff-s02.1/stages.md), [candidate data model](handoff-s02.1/data-model.md)
and [proposed acceptance contracts](handoff-s02.1/acceptance.md).

Current implementation checkpoint: [Session 8 with S02.1](verification-session-8-s02.1.md),
[implemented local API](foundation-api.md), [schema-derived mutation OpenAPI](api-foundation.openapi.json),
and ENG-003–005. Earlier availability/build blockers are historical; current
external/manual gates are in registries/gaps.csv. v0.1 readiness is not approved.

Supporting visual reference: [original Claude MVP design review](design/CLAUDE-MVP-DESIGN-REFERENCE.md)
and [compatible task follow-ups](design/CLAUDE-MVP-BACKLOG.md). The original HTML is
preserved unchanged; this reference does not replace approved product rules.

Latest provider checkpoint: [Neon Session 8 verification](verification-neon-session-8.md)
and [ENG-006](decisions/ENG-006-managed-database-owner.md). Actual provider RLS,
TLS and pool reuse checks pass for the implemented foundation; release gates remain.

Shared visual foundation: [Session 8 design implementation](verification-design-session-8.md)
and [ENG-008](decisions/ENG-008-shared-child-visual-foundation.md). The child preview
remains synthetic; compatible shared components and local typography are implemented.

Remote CI/container and lifecycle verification:
[GitHub checkpoint](verification-ci-session-8.md), including successful Linux
evidence, the observed teardown failure and its correction. Historical reports
are preserved; use the current gap/task registers for readiness.

Latest infrastructure checkpoint: [read-only VPS audit](verification-vps-session-8.md)
and [ENG-010](decisions/ENG-010-shared-vps-audit.md). Audit/access is resolved;
actual host readiness remains a deployment gate. Host-specific evidence stays private.

Direct-host foundation: [deployment checkpoint](verification-production-foundation-session-8.md)
records the authorized public engineering preview. Readiness and protected APIs
remain closed; this supersedes earlier deployment-blocked status only for that
limited scope. Google authentication is the next active item.

Google identity work: [implementation and evidence](verification-google-auth-session-8.md)
and [ENG-012](decisions/ENG-012-google-only-external-identity.md). External identity
is separate from the gated application/data runtime; provider success needs its
own live verification.

Current local UI checkpoint: [landing preview](verification-local-landing.md),
with [ENG-013](decisions/ENG-013-local-product-ui-checkpoints.md). Landing review
precedes parent-page development; no push or deployment is authorized for this
local review.
