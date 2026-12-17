# Foundation package review

2026-12-17. All 26 packages reviewed against current registry and actual evidence.
18 Done, six Verification, two Draft. Done is scoped implementation, not release approval.
Physical/manual/infrastructure/credential/operational gates remain; readiness stays 503.

| Package | Scope                                     | Status       | Remaining gate                                |
| ------- | ----------------------------------------- | ------------ | --------------------------------------------- |
| TK-001  | Initialize Next.js pnpm strict TypeScript | Done         | Implemented scope verified; see task evidence |
| TK-002  | Module structure and import boundaries    | Done         | Implemented scope verified; see task evidence |
| TK-003  | AGENTS.md and specification registries    | Done         | Implemented scope verified; see task evidence |
| TK-004  | Lint formatting CI                        | Done         | Implemented scope verified; see task evidence |
| TK-005  | Typed environment validation              | Done         | Implemented scope verified; see task evidence |
| TK-006  | PostgreSQL Drizzle migrations             | Done         | Implemented scope verified; see task evidence |
| TK-007  | Database roles RLS tenant context         | Done         | Implemented scope verified; see task evidence |
| TK-008  | Transaction and idempotency foundations   | Done         | Implemented scope verified; see task evidence |
| TK-009  | Better Auth parent authentication         | Verification | GAP-009                                       |
| TK-010  | Actor authorization                       | Done         | Implemented scope verified; see task evidence |
| TK-011  | Family creation preferences               | Done         | Implemented scope verified; see task evidence |
| TK-012  | Child profile creation                    | Done         | Implemented scope verified; see task evidence |
| TK-013  | Atomic wallet Tuni initialization         | Done         | Implemented scope verified; see task evidence |
| TK-014  | Entitlement policy Free defaults          | Done         | Implemented scope verified; see task evidence |
| TK-015  | Design tokens                             | Done         | Implemented scope verified; see task evidence |
| TK-016  | Accessible components layouts             | Verification | GAP-011                                       |
| TK-017  | English Malay localization                | Done         | Implemented scope verified; see task evidence |
| TK-018  | API contracts errors                      | Done         | Implemented scope verified; see task evidence |
| TK-019  | Outbox worker SSE prototype               | Verification | GAP-012                                       |
| TK-020  | TV compatibility harness                  | Verification | GAP-005                                       |
| TK-021  | Physical TV investigation                 | Draft        | GAP-005                                       |
| TK-022  | VPS audit                                 | Draft        | GAP-006                                       |
| TK-023  | Container build staging deployment        | Verification | GAP-006                                       |
| TK-024  | Test fixtures database tests              | Done         | Implemented scope verified; see task evidence |
| TK-025  | Backup restoration baseline               | Verification | GAP-014                                       |
| TK-026  | Admin authentication MFA foundation       | Done         | Implemented scope verified; see task evidence |

Evidence details remain in `docs/registries/tasks.csv`, provider/design reports and
`docs/verification-ci-session-8.md`. No v0.2 task was promoted across the gate.
