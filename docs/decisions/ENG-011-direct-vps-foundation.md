# ENG-011 — User-authorized direct VPS foundation deployment

2026-12-17. The user explicitly chose the existing audited VPS for production,
deferred staging, and authorized an aliffazmi.com subdomain. Engineering selection:
`ruqio.aliffazmi.com`. Later instruction: finish this deployment, then Google
sign-in; keep other blockers in view without pursuing them now.

This supersedes ENG-010's undecided host/deployment authorization boundary. It
does not claim the host lifecycle issues are fixed, waive all S08 acceptance, or
authorize unrelated site changes, purchases or platform upgrades. The current
release is the synthetic engineering foundation; account/data routes stay gated
until external identity/runtime configuration is implemented and verified.

Use the existing Nginx and a dedicated nonroot systemd service, private loopback
port 43108, resource caps and an isolated pinned Node 22.24.0 runtime. Do not
replace global Node/PM2, install an unsupported Docker stack, upgrade the shared
OS or alter unrelated runner/service environments. This is a documented direct
deployment packaging exception to the container-first proposal; retain container
verification and future staging plans.

Node binary compatibility (kernel/libc) is separate from vendor OS maintenance.
The host's audited lifecycle and operational risks remain open in GAP-015. User
deployment authorization does not make the OS supported or account release ready.

Build on Linux CI, inspect the standalone artifact for environment files and
escaping links, record source/archive checksums, and deploy only the verified
artifact. No source checkout, build toolchain or service credentials are needed
on this shared host for the current gated foundation. Serve public assets/static
chunks from the same immutable release. Record previous symlink/config state
before activation and roll back only Ruqio changes if verification fails.

Create one hostname-specific Nginx vhost and one Cloudflare DNS record; preserve
other records, global TLS mode and existing sites. Obtain/verify a hostname-valid
origin certificate before exposing HTTPS. Test private loopback, host routing,
TLS and actual public response; verify accounts/data/gallery remain gated and
readiness remains 503. No unsupported readiness claim or silent auth fallback.

Google sign-in is the next authorized work item. Other external/manual/recovery
gates remain documented on hold, not marked complete. Do not seed a real admin
or put child records into public previews.
