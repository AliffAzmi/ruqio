# Session 8 — Read-only VPS audit

2026-12-17. The user identified the intended existing VPS and supplied its root
password through an ignored local file. Strict saved host-key verification passed.
Authenticated SSH multiplexing was established and reuse verified before removing
the temporary password file/helper. Owner-only local control socket retains the
session for one hour of inactivity. No authorized key or remote account was added.

## Result

**TK-022 / SP-01 audit completed. The host is not approved for Ruqio staging.**
The user-specified machine is shared with existing applications, databases, proxy
routing and self-hosted CI runners. The point-in-time resource snapshot shows
potential headroom, but host lifecycle/runtime support and operational isolation
do not meet the approved deployment baseline. Capacity is not the sole gate.

No OS/package installation, update, service restart, firewall/proxy/DNS change,
database operation, container deployment or purchase occurred. SSH authentication
and read-only queries naturally generate normal host access/audit records; no
application or system configuration was modified.

Host addresses, account details, domains, routing/process inventory, firewall
details and service diagnostics remain only in ignored `.local/vps-audit/`, mode
0600 files in a 0700 directory. See its private `AUDIT.md`, `audit.json` and
`followup.json` locally. They must not be copied into public Git or CI logs.
No raw logs, application environments, process arguments, database contents or
private TLS keys were collected.

## Evidence collected

- OS release, architecture/kernel, CPUs, memory/swap, load and short CPU sample.
- Filesystem/block-device capacity; corrected the earlier unverified disk assumption.
- Running/failed systemd units, timers and narrowly selected runtime versions.
- Listening bind addresses and process names; no process arguments.
- Restricted proxy routing metadata and referenced public certificate expiries.
- Effective SSH options, UFW and IPv4/IPv6 INPUT-policy summaries; upstream/cloud
  firewall coverage is unverified, not assumed absent.
- Existing local APT update metadata/count and Ubuntu Pro attachment status.

This is a snapshot, not a performance, penetration-test, peak-load or full
vulnerability certification. Failed service units were recorded without restarting
them or inferring that every existing site is down. Referenced certificates were
not expired at inspection; public trust and renewal success need separate review.
Provider backups and a restore of this host's existing workloads remain unverified.

## Scope resolution

GAP-006 access/audit is resolved. New engineering gap **GAP-015** records the actual
host readiness blocker; it is not a recovered historical requirement. TK-023 stays
in Verification: its Linux image proof passed, but target deployment is blocked.

Prepared [isolated preview candidate](../infra/staging/PLAN.md) and Compose definition
locally. It is reviewable and not executed. An approved supported target, recovery
coverage and deployment scope are prerequisites. Existing services/global Node and
runner environments must be preserved. Installing Docker or upgrading a shared
host is not a routine read-only audit action.

The next concrete choice is a separate existing supported host, a separately
budget-approved new staging host, or a maintenance/migration plan for the shared
host with verified backup and rollback. No option has been purchased, activated
or applied automatically. The proposed private synthetic preview binds loopback
only and keeps readiness/protected APIs unavailable; no public production rollout.

## Authoritative lifecycle references

Checked against [Ubuntu's security maintenance schedule](https://ubuntu.com/security/esm),
[release cycle](https://ubuntu.com/about/release-cycle),
[Docker's supported Ubuntu hosts](https://docs.docker.com/engine/install/ubuntu/)
and [Node release status](https://nodejs.org/en/about/previous-releases).
Detailed version-to-host findings stay in the private report.

## Local and Linux verification

Formatting and whitespace checks passed. [Linux CI run 50048733898](https://github.com/AliffAzmi/ruqio/actions/runs/50048733898)
passed for source `ac9318a`: the isolated preview Compose configuration validates,
the existing restricted image smoke passes, and the full verify job passes
(23 PostgreSQL tests, 19 browser tests, build and live HTTP checks). The new
candidate's resource caps and actual host deployment remain unverified.
[Sanitized metadata](evidence/vps-session-8/ci-validation.json) preserves the result;
no private server details or credentials were included in that run.

Current 26 Foundation package states: 19 Done, six Verification, one Draft. This
does not constitute S08 sign-off. Physical TV/manual accessibility, real external
auth/email, recovery and operational hardening remain separate gates. Readiness
stays 503 and no v0.2 gameplay work began.
