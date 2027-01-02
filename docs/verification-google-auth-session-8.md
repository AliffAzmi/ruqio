# Session 8 — Google identity implementation checkpoint

2026-12-30. Implementation and provider setup continue under ENG-012. External
Google callback/user consent and deployment verification are still pending at this
checkpoint. Public foundation remains the previously verified release until its
replacement artifact passes Linux CI and activation checks.

## Implemented

- Google-only identity factory; verified Google/local email linking, secure cookies,
  explicit origin/CSRF/state/PKCE protection and no provider-token/photo retention.
- Separate opt-in external auth runtime; restricted pooled Singapore TLS URL and
  credential validation. Existing application/data APIs remain local/test only.
- Strict external auth endpoint allowlist and initiation body; clients cannot request
  extra Google scopes, offline access, direct ID-token sign-in or foreign redirects.
- Parent EN/BM sign-in/status/logout page and safe generic errors. The parent preview
  links to it. Without configuration it renders an unavailable state, not mock login.

## Verified locally

31 real PostgreSQL integration cases pass: the earlier 23 foundation tests plus
eight Google/HTTP tests using synthetic signed provider responses and the actual
Better Auth callback/Drizzle adapter. Cases cover state/cookie rejection, replay,
verified sign-in/linking, denial of unverified emails, discarded provider tokens,
password-route closure, external endpoint/DTO/origin restrictions and fail-closed
configuration. This is not a successful live Google sign-in claim.

16 unit cases pass, including four Google configuration/DTO cases. Scoped unit
coverage is 100% lines/branches. The unchanged existing critical integration
coverage scope reports 98.34% lines and 96.51% branches; it is not whole-product
or whole-authentication coverage. Nine structural/release archive tests, formatting,
lint and strict types pass locally. Linux build/browser/release evidence is pending.
The user's running dev build and .next directory were not rebuilt or stopped.

## Provider and database setup

A dedicated Ruqio Google Cloud project and restricted web OAuth client are created.
Only the canonical production Google callback URI is registered. Consent is External
in Testing mode with one approved test user. Contact/policy/credential permissions
were explicitly approved in this chat. No billing or additional Google API access
was activated. Credentials are held only in ignored owner-only .local/google-auth;
the generated download was moved there without altering unrelated Downloads files.

A separate Free PostgreSQL 17 project in Singapore uses fixed 0.25 CU bounds.
Canonical migration replay and initial zero users/children were verified on both
an isolated preflight child and the empty production baseline. Auth-role clients
have verified TLS, no superuser/BYPASSRLS and cannot read child tables. No active
role password matches recorded query text. Sanitized preflight/production evidence
is in docs/evidence/google-auth-session-8. Host receives only auth runtime credentials.

An incorrect first provisioning call created an unused empty default-region project.
No migrations or user data were put there. The user explicitly approved deleting
that exact project, and deletion completed; the correct Singapore target and prior
synthetic verification project are preserved. No paid resource was activated.

## Remaining scope

Actual user sign-in/consent, logout/session revocation and deployed HTTPS checks
remain pending. Real email, recovery/host hardening, physical accessibility/TV and
other previously deferred gates remain open. No child gameplay or S08 sign-off.

## Additional identity coverage and first Linux result

A focused identity-factory coverage run initially measured 87.5% branches, below
the 90% critical target. Added real local reset-delivery and Google-mode no-mail
fallback assertions; the factory now measures 100% lines/branches/functions across
31 integration cases. Added that factory to the permanent integration coverage
scope. This replaces the earlier statement that its coverage was outside the scope.

Linux CI run 52751301664 passed build, container smoke and integration checks but
failed one browser locator: the revised preview notice also contained the words
“engineering preview”, so a substring text locator became ambiguous. Nineteen
other browser cases passed. Corrected the preview-label locator to exact matching;
a fresh final-source run is required before release. No failed artifact was deployed.

## Deployed checkpoint — 2026-12-30

Final source `42bb5be838fccb6a209a82ce764ec72037f59ddc` passed
[Linux CI 52752006391](https://github.com/AliffAzmi/ruqio/actions/runs/52752006391):
31 PG integration, 16 unit, 20 browser checks, structural checks, build, live HTTP,
container and standalone artifact smoke. The inspected archive SHA-256 is
`6680c932061d58da277aa93e0615121f14588c6a0ce8ffbc56168df7729a3533`.

The exact artifact and Google-only runtime configuration are now active on the
dedicated Ruqio service. Origin checks verified anonymous session 200/no-store,
Google authorization initiation with the canonical callback/basic scopes/PKCE and
secure state cookie, foreign-origin denial, password/account-token route closure,
family/data 503, gallery 404 and readiness 503. Existing core services, service
unit and Nginx were preserved. Prior release remains available for rollback.
The package's default accountAccessEnabled=false describes its unconfigured
foundation; this deployment explicitly opts into only the ENG-012 identity slice.

Public browser verification opened https://ruqio.aliffazmi.com/auth/sign-in over
normal HTTPS and visibly rendered the Malay parent heading and Google button,
preserving the user's selected locale. Actual Google user consent/callback and
live logout verification are still pending user interaction. No claim of complete
Google sign-in, parent onboarding, gameplay or S08 sign-off is made. Next session
starts with that live consent/session/logout check, then reviews parent onboarding
within the existing foundation scope. Other deferred gates remain on hold.

A stalled GitHub CLI artifact download was stopped. The same CI artifact was
retrieved with bounded macOS curl requests and normal certificate validation,
without forwarding GitHub credentials to artifact storage. No failed CI artifact
was deployed and the user's local dev build was left untouched.

## Live Google verification — 2027-01-02

The user completed the live Google account/consent flow. The canonical HTTPS
sign-in page displayed the authenticated account and Sign out control. A full
reload preserved the signed-in state. Clicking Sign out restored Continue with
Google, and another full reload remained signed out. The browser is left signed
out. This closes the pending live Google callback/session/logout UI check for
the approved single test account. Sanitized evidence is in
[evidence](evidence/google-auth-session-8/live-browser-verification.json); no account
email, cookies, OAuth codes or tokens are committed. Server-side revocation remains
covered by the existing synthetic-provider/real-PostgreSQL integration tests; this
browser check did not extract or replay session credentials.

This supersedes earlier pending-live-provider statements only for the Google
slice. TK-009 remains in Verification because real email/password delivery is
still on hold. Google consent remains in Testing mode. Family/child data APIs
remain gated; parent onboarding, gameplay and full S08 approval are not implied.
Next active product checkpoint is reviewing and implementing parent onboarding
within the approved foundation scope; keep other deferred gates recorded. No
VPS or runtime change was needed for this live browser verification.
