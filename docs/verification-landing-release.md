# Approved landing release

The user accepted the local illustrated landing and ground shadow, then explicitly
authorized pushing/deploying that slice and beginning the parent page locally.
ENG-013 records the boundary. No parent feature code is in this release.

Source `37cee39fed145999bc13e1d49b7af7807d37ab4d` passed
[Linux CI 53257015544](https://github.com/AliffAzmi/ruqio/actions/runs/53257015544):
structural checks, formatting/lint/types, unit coverage, PostgreSQL integration,
browser suite, platform checks, build, container and actual standalone artifact
smoke. The earlier run passed build/integration/browser tests but failed an obsolete
homepage-text smoke assertion. Corrected the assertion for the approved landing
and added checks for the SVG logo and all four WebP illustrations; no failing
artifact was deployed.

Inspected artifact SHA-256:
`a9a68b03419fe91fff84549875253c93679e80147cc835b0ff4ad3957ff09557`.
The exact immutable release is active on the existing isolated Ruqio service.
Previous source `42bb5be838fccb6a209a82ce764ec72037f59ddc` remains for rollback.
Only the Ruqio service restarted. Runtime credentials/configuration, service unit,
Nginx and existing core services were preserved. No migration, provider, billing,
OS/runtime upgrade or unrelated restart occurred. The renewed temporary password
file was removed after establishing the reusable SSH session.

Origin checks verified landing, parent synthetic shell, Google sign-in, anonymous
session/no-store and all new assets. Readiness/family API remain 503; extra auth
and gallery remain 404. The public HTTPS page visibly rendered the accepted logo,
hero/ground shadow, fixed header, illustrated cards and content in Chrome. No TLS
bypass or DNS changes were needed. Sanitized evidence is in
[evidence](evidence/landing-release/deployment.json).

The parent design candidate remains on a separate local branch, not pushed or
deployed. Existing Google Testing audience, protected-data gates, deferred
operational risks and S08 release limitations remain unchanged. Publishing this
informational page does not launch family setup or gameplay.
