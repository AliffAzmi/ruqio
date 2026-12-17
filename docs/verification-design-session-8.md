# Session 8 — Shared visual foundation checkpoint

2026-12-17. Continues S04/S08 under the user's existing autonomous authorization,
approved specifications and original Claude MVP addendum. No restart or gameplay
scope expansion. Engineering rationale: [ENG-008](decisions/ENG-008-shared-child-visual-foundation.md).

## Implemented

- Shared Button tone variants: primary, secondary, positive and danger. Child
  primary is gold/navy with tactile depth; parent primary remains navy/white.
  Disabled and busy use native disabled semantics; busy also has aria-busy.
- Shared Card playful appearance with approved radius/depth, and approved
  parent/child/TV card heading sizes. PillNav uses native labelled links, current
  state and wrapping layout. The child preview uses the shared navigation style.
- Child focus emphasis, 56px targets, accessible semantic colors and 120ms press
  feedback. OS reduced motion removes transitions, animation and pressed movement.
  A local gallery checkbox demonstrates the same reduction contract; persistent
  application/family preference integration is not claimed.
- Expanded local/test-only gallery in English and Malay, with explicit synthetic
  labels and no task/award/profile operations. Parent and child variants are shown
  together for review. Existing semantic dialog/focus behavior remains intact.
- Approved Baloo 2/Nunito variable WOFF2 Latin/Latin Extended fonts self-hosted
  locally with system fallback and font-display swap. Both original OFL notices
  retained; file signatures, source URLs, sizes and hashes recorded in
  [font manifest](../public/fonts/manifest.json). No runtime CDN requests.

These compatible patterns implement REF-01's shared foundation and part of
REF-07. They do not implement maps, avatars, tasks, economy, calendars or shop.
Those remain attached to their existing future-release tasks and S08 gates.
Production illustration/content and conditional Arabic font work remain open.

## Verification

Checks ran in a disposable source copy with shared immutable dependencies, an
independent `.next` directory and a dedicated loopback server on 3108. No `.local`
credentials were copied into it. The user's active dev process/build/database were
not stopped, rebuilt or migrated. Source changes naturally remain available to
the user's development checkout.

| Check                                              | Result                                                                                                                                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Structural/module/locale checks                    | 5 passing tests                                                                                                                                                                       |
| Formatting, zero-warning ESLint, strict TypeScript | Pass                                                                                                                                                                                  |
| Unit tests / configured coverage scope             | 12 pass; coverage report is limited to configured unit files, not whole product                                                                                                       |
| Optimized Next build and separate worker compile   | Pass; final source built independently                                                                                                                                                |
| Chromium regression                                | 19 pass, including previous 14 tests and five new design checks                                                                                                                       |
| New browser checks                                 | Local font loading without external requests; EN/BM contrast and 56px targets; 320px reflow; doubled CSS zoom layout; focus; busy/disabled/native links; OS OR gallery reduced motion |
| Existing browser checks                            | Synthetic routes, locale persistence/fallback, live/ready health, dialog trap/restoration, axe and 720/1080 TV harness regressions pass                                               |
| Font artifacts                                     | Four WOFF2 signatures and all six font/license hashes verified; no binary modification                                                                                                |
| Credential scan before first push                  | Known private local/Neon credential bytes absent from all existing Git history and current tracked candidates; not a general security certification                                   |

Screenshot review prompted a correction to card/section heading sizes before final
build/regression. [Evidence](evidence/design-foundation-session-8/) preserves build,
browser and check logs plus English/Malay 320px captures. No new database code
changed in this checkpoint; the prior 21 database tests and 16 actual Neon checks
remain separate evidence, not newly rerun claims.

Both font licenses were reviewed from their authoritative Google Fonts sources:
[Baloo 2](https://github.com/google/fonts/blob/main/ofl/baloo2/OFL.txt) and
[Nunito](https://github.com/google/fonts/blob/main/ofl/nunito/OFL.txt). Python's
separate CA store initially rejected the download certificate; system curl's
verified TLS succeeded. Certificate verification was not disabled.

## Current gates

At this design checkpoint the 26 Foundation packages contained 17 Done, seven
Verification and two Draft packages. The later [CI checkpoint](verification-ci-session-8.md)
resolves remote CI and container verification; current task states are in the register.
Done describes implemented scope, not external readiness. The user's supplied remote
is `https://github.com/AliffAzmi/ruqio.git`; authenticated write access and empty
initial refs were verified before any push. No remote history was replaced.

Physical TV models/remotes, manual assistive technology review, real email/Google
credentials, VPS access, Docker SIGKILL, external recovery and deployment worker
hardening remain gates. Readiness stays 503, and no production or gameplay release
is claimed. See [gap register](registries/gaps.csv) for current status.
