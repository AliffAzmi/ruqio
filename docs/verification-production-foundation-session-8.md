# Session 8 — Direct-host foundation checkpoint

2026-12-30. User-authorized continuation of ENG-011. This is a deployed synthetic
engineering foundation, not a usable product, production authentication release
or S08 sign-off. Google sign-in is next; unrelated operational gates remain on hold.

## Deployed scope and evidence

Linux CI [50051627880](https://github.com/AliffAzmi/ruqio/actions/runs/50051627880)
produced the standalone release from source
`21c9f128a33e667a4005c28ad4711a4595166e11`. Its inspected archive SHA-256 is
`8cedb220ea195e533f7481ce6457e0a66763fa37c3e4e8789551f80207799179`.
It runs under a dedicated locked nonroot identity and isolated pinned Node runtime,
using an immutable release directory and current symlink. No global runtime, OS
upgrade, unrelated app restart or production database provisioning occurred.

One hostname-specific vhost and DNS record serve `https://ruqio.aliffazmi.com`.
Cloudflare proxying is enabled. A hostname-scoped Strict TLS rule preserves the
zone's existing global TLS mode. A trusted hostname-valid origin certificate was
issued; OpenSSL trust/hostname verification passed. Separate ACME configuration,
webroot, timer and renewal hook preserve existing certificate configuration.
The isolated certificate renewal dry-run exited 0 on 2026-12-30. Nginx syntax
validation and service activation passed. The timer is enabled and active;
future unattended renewal success has not yet been observed.

Normal public HTTPS verification from the VPS through Cloudflare returned:

| Route | Status |
| --- | --- |
| `/`, `/kid`, `/api/health/live`, `/fonts/nunito-latin.woff2` | 200 |
| `/api/health/ready`, `/api/auth/get-session`, `/api/v1/families/current` | 503 |
| `/preview/components` | 404 |

Browser verification independently loaded the public preview and switched EN/BM,
then restored English. The laptop terminal resolver retained a negative DNS answer;
its HTTP probe did not reach the service. No local DNS settings were altered.
Account/data APIs remain intentionally closed. The engineering notice remains
visible and no accounts, child records or gameplay are served.

## Limits and preservation

Existing core services remained active and unrelated proxy configuration hashes
were unchanged. Detailed host inventory, route evidence and rollback/activation
records stay in ignored owner-only `.local/vps-audit/`; no credentials or private
host diagnostics belong in public Git. The temporary password/helper were removed
after establishing the reusable SSH control session.

The host does not expose the memory cgroup controller. The configured MemoryMax
must not be described as an enforced hard limit; the Node heap limit is narrower
than total process memory. Host lifecycle, recovery, network and remaining
operational risks in GAP-015/GAP-014 are not remediated by deployment authorization.
Full readiness, physical TV/accessibility evidence, real email and gameplay remain
open. Google-only sign-in must receive its own implementation and verification
checkpoint before any external account access is enabled.
