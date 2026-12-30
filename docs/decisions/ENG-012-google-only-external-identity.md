# ENG-012 — Google-only external identity verification slice

2026-12-30. Continues ENG-011 and the user's instruction to resolve Google sign-in,
then keep other blockers on hold. Approved F01 and S02.1 identity rules remain
authoritative: verified parent identities, verified matching-email linking and
separate mandatory-MFA admin proof. This does not remove the email/password MVP
requirement. Its real transport remains deferred; local/test password flows remain.

Use the existing self-managed Better Auth and Drizzle auth schema. No managed-auth
migration, new domain module or speculative table is needed. A separate Free
PostgreSQL 17 project in Singapore starts empty; the synthetic verification project
is not repurposed. Apply the seven canonical migrations on an isolated child first,
then the empty production baseline. Runtime uses only the restricted ruqio_auth
role through a certificate-verified pooled connection. No privileged installer
credential goes to the app host. No users, children or real admin are seeded.

External identity is an explicit production-only opt-in with complete credentials,
canonical HTTPS origin and verified TLS. Its runtime is separate from the existing
local/test application runtime. Opening this identity slice must not open family,
child, admin or data routes. Readiness remains 503. The externally allowed auth
routes are Google redirect initiation/callback, current session and sign-out;
password/reset, account-token, linking-management and MFA-management endpoints
remain unavailable externally in this slice.

Request basic OpenID/email/profile only, with PKCE/state/cookie checks and online
access. No offline refresh grant, One Tap or direct ID-token login. Strict initiation
DTO rejects extra scopes, token input, additional parameters and foreign callbacks.
Keep origin/CSRF checks explicitly enabled even in the integration test environment.
A Google profile must assert verified email before creating/linking an identity.
Existing local email must also be verified before implicit same-email linking;
never add a trusted-provider override that bypasses verification.

The app needs provider subject and verified local identity, not continuing Google
API access. Drop provider access/refresh/ID tokens before account persistence;
do not copy Google profile photos. Account and session cookies do not contain
provider token material. Token encryption is also enabled defensively, but the
retention test requires these token columns to be NULL, including on new login.

Keep the Google consent audience in Testing mode, with the user-approved single
test account. The user explicitly approved its contact email, Google User Data
Policy acceptance, restricted web OAuth client creation and sole test-user access.
The actual Google sign-in/consent and logout must be verified separately; synthetic
provider responses are not live-provider evidence. Do not publish the OAuth app
broadly or describe the MVP/S08 as complete. Other operational/manual/recovery
requirements remain recorded and on hold.
