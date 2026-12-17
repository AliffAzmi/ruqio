# ENG-008 — Shared child visual foundation

2026-12-17. Routine engineering implementation of the confirmed design addendum,
approved U01/U12, brand system and Session 8 S04/TK-015–017. See ENG-007 and
`docs/design/CLAUDE-MVP-DESIGN-REFERENCE.md` for source precedence.

Extend existing Button and Card components instead of creating a separate child
component family. Button tone is explicit primary/secondary/positive/danger;
primary appearance follows its containing child surface, while parent remains
navy. Busy implies native disabled and aria-busy, preserving the visible label.
Playful card appearance uses approved 24px radius and restrained depth. PillNav
uses ordinary labelled navigation links and aria-current, not incomplete tab roles.

Use gold/navy contrast, approved semantic colors, 56px child targets, gold/dark
focus emphasis and wrapping text. Tactile press movement uses the approved 120ms
button duration; OS reduced motion always wins. A gallery-only local preference
demonstrates the same CSS reduction contract. It is not a persistent family/app
setting and does not introduce profile persistence or a speculative schema field.

Self-host the approved Baloo 2/Nunito families using unmodified variable WOFF2
Latin/Latin Extended subsets. Inspect source licensing, retain both original OFL
1.1 notices, pin bytes/hashes and provide system fallback/font-display swap. No
Google Fonts request occurs at runtime. Fonts are served under public/fonts and
load through local CSS; no package or lockfile change is needed. Production
illustrations and conditional Arabic typography remain separate review work.

The child route remains a labelled synthetic preview. Gallery examples do not
submit tasks, unlock progress, award stars, change identity or access protected
records. No new gameplay, actor, database or network contract is introduced.

Validate in an isolated source copy/build so the user's active `.next` and local
database remain untouched. Preserve automated contrast/reflow, font loading,
busy-state, focus, locale, motion and existing TV harness results. These do not
replace manual assistive-tech review or physical TV testing.
