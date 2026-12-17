# Isolated preview setup candidate

Prepared after the read-only Session 8 host audit, 2026-12-17. Not deployed or
approved for the audited shared host. No purchase, plan activation or server
modification is implied. See `docs/verification-vps-session-8.md` and GAP-015.

## Concrete scope

Use a separately identified supported Ubuntu 24.04 LTS host with verified access,
recovery coverage and approved installation scope. Preserve any existing workloads.
Create an isolated `/opt/ruqio-staging` release area, a dedicated deployment
identity, and an image built from the reviewed Git commit. Pin its immutable
digest before execution; the Compose variable is not a permission to use arbitrary
mutable images. No existing service, global Node or unrelated runner is replaced.

The candidate Compose file exposes only `127.0.0.1:43108`, avoiding the audited
host's occupied application ports. Recheck availability immediately before use;
this audit does not reserve a port. Review through an SSH tunnel initially. No
DNS change or public proxy reload is needed for that private synthetic preview.

Run the web process as node, read-only root filesystem, bounded tmpfs, dropped
capabilities, no-new-privileges and bounded logs/processes/resources. The 512MiB /
0.75CPU values are provisional caps, not measured capacity or product-performance
guarantees. Test health, cold starts and constrained-memory behavior before adoption.

No database, email, Google, R2 or payment credentials are supplied. Preview runtime
keeps protected APIs unavailable, component gallery hidden and readiness 503.
The public synthetic shells and local fonts can be reviewed. No worker, family
records, gameplay or external-auth rollout is included in this candidate.

## Checks and rollback before any execution

1. Resolve host lifecycle/support and operational isolation; verify backup and
   recovery access. Do not upgrade the shared host as a routine deployment step.
2. Record target, source commit, image digest, available port, dedicated identity,
   baseline services and explicit allowed change set. Avoid commands/outputs with
   secrets and never publish host-specific inventory to public Git.
3. Validate Compose, image identity/nonroot startup and live/ready/auth/data/gallery
   gates on the approved test host. No startup until the target gate is resolved.
4. Verify resource impact against the baseline; stop only the Ruqio Compose project
   if existing workloads regress. Do not delete other containers/images/volumes.
5. Rollback removes/stops only this preview project and restores its previous
   reviewed image if present. No database migration or restore is part of this scope.

The current Linux CI validates the candidate Compose syntax only; the existing
container smoke covers the same image's preview gates. It does not prove the new
resource caps or a host deployment. Public HTTPS, worker operation and real auth
need separately reviewed configuration and the existing release gates.
