# ENG-005 — Separate admin proof and least privilege

2026-12-17. Sources: S02.1 S06/TK-026, rules Identity/admin, SUP-AC-09,
numbered security §13. New physical mapping; not historical ADR text.

Add a provisioned auth.admin_principal, separate hashed admin_session and append-only
audit.admin_audit_event. These map required admin identity/session/audit responsibilities
omitted from the candidate entity CSV. No public self-provisioning API exists.
No real admin principal is seeded. Synthetic principals exist only in tests.

Issue an opaque admin credential only after verified recent parent authentication,
an active provisioned admin role and explicit valid TOTP confirmation. Enrollment
alone is insufficient. Five factor failures lock issuance for five minutes; record
sanitized audit events. Sessions expire after 8h absolute/15m idle and remain linked
to the authoritative parent session. Parent logout deletes linked admin credentials;
disabling MFA/identity verification/provisioned access denies admin resolution.
Parent cookies and client actor/role headers never constitute admin authority.
No credentials are stored in transport idempotency records or logs.

Five roles: super, support, billing, content, operations. The current metadata
status action permits operations/super only. No family data, private photos,
impersonation, wallet edits or financial activation is exposed. Future admin
features must add separately reviewed permission checks; this is not a broad
permission grant for any role. HTTP routes remain local/test gated.
