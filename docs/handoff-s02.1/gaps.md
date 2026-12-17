# Outstanding gap register
M = missing source or external evidence; P = proposed resolution. No routine confirmation required for reversible technical choices. Significant product/security/financial ambiguity escalates only affected task.

| Gap | Affected | Resolution / gate |
|---|---|---|
| Full historical transcripts, ADR001–204, 307 features, individual stories and AC IDs | TK-003,141 | M; recover export if available; use new IDs, never claim exact historical recovery. |
| Complete entity inventory, physical ERDs, auth library schema | TK-006–014 | P candidate registry; verify Better Auth and actual PG roles/constraints before migration. |
| Owner bootstrap RLS and auth actor lookup | TK-007,009,011 | Spike real pooled transactions; no broad bypass. |
| Exact API DTOs/errors and route naming | TK-018 onward | P endpoint registry; derive OpenAPI from reviewed Zod; U10/U13 route reconcile. |
| Task per-stage/day count conflict 1–10 vs 1–20 | TK-063 | M; do not silently choose final builder limit; independent engine work can continue. |
| Canonical slot identity, schedule edits, contribution candidate revisions | TK-030,058,064 | M physical design; propose ADR and concurrency tests before affected writes. |
| Calendar pause abuse prevention | TK-060,065 | M; preserve approved calendar boundaries, no retro removal; resolve policy before exposure. |
| Checkpoint/gate revisions and late settlement | TK-066,074 | M; validate no duplicate or locked stage credit. |
| Exact content rows, translations, art manifests, glossary | TK-027,080,087,117 | M; synthetic fixtures only until approved content; bilingual/Islamic review. |
| Physical TV, VPS OS/capacity, Neon pooling, Better Auth, SSE, jobs | TK-007,009,019–025 | M evidence; run spikes; no compatibility or deployment claims. |
| Photo HEIC, storage credentials and retention | TK-092 | M; evaluate private processing and deletion before enabling. |
| FPX provider contract/fees, SSM, legal, pricing | TK-122–140 | M; sandbox only, no real payment. |
| Commercial recovery and privacy obligations | TK-138,155 | M; restore evidence, PDPA/legal review. |
| Brand/domain/trademark/linguistic clearance | TK-159 | M; no purchases or public launch claims. |
| Local repository state and verification | S01–S08 | M in ChatGPT; Codex inspect and record actual results. |

Release sequencing correction: quotas at first resource creation; solat dedup before any solat reward; privacy baseline before external family testing; stock/limit safeguards before exposing those options; admin MFA before admin access. Do not defer these to nominal later work packages. Dependencies.csv is a proposed direct DAG, not a complete schedule; release gates, external dependencies and task-specific acceptance still apply. Split cyclic feature integration into contract/implementation/test tasks if necessary; do not force premature implementation.
