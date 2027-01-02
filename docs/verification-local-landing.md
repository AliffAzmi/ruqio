# Local landing page review checkpoint

Branch: `feat/local-landing-page`, based on `569ecf5`. Latest user instruction:
landing only, local preview/review before parent pages; no push or deployment.

## Result

Working preview is running at http://127.0.0.1:3000 and is open in Chrome.
The page contains a branded navigation/header, illustrated adventure hero,
parent sign-in links, three-step explanation, family section, native FAQ, final
CTA and development-status footer. EN/BM switching uses the existing server
locale action and persists on reload. Only the existing parent sign-in route is
linked; no parent page, protected workflow, TV/child implementation or gameplay
was added. Local authentication availability is unchanged.

Design sources: docs/07-ui-ux.md, docs/15-brand-guidelines.md,
docs/handoff-s02.1/ui.md and docs/design/CLAUDE-MVP-DESIGN-REFERENCE.md.
The artwork is original decorative concept SVG with no recorded game state.
Rounded cards, tactile links, scenic sky/grass/gold, Baloo 2/Nunito and practical
parent entry follow the reference. Product copy follows parent review and real
world activity rules without invented economics, social proof or pricing.

## Verification

- Six new browser cases pass: local-only resources/public navigation, section
  anchors/native keyboard FAQ, 320/768/1440 layout and 44px controls, automated
  WCAG A/AA scans, EN/BM persistence and Malay narrow-layout checks.
- Existing browser suite: 18 unchanged cases passed in the final broad run, plus
  two corrected control-scope cases passed in a targeted rerun: 26 verified total
  including the six new landing cases. Existing child/TV routes were not changed.
- Nine structural/archive checks, format check, zero-warning lint and TypeScript
  pass. No database or production build was needed for this presentation slice.
- Manual public-browser review inspected hero, illustration and lower-section
  layout, followed section navigation and returned to the hero for user review.

The initial local run exposed development-tool controls and a hardcoded test-port
assumption in older tests. Disabled the Next dev indicator, made the font-origin
check use the configured base URL and scoped target-size assertions to main.
The former root synthetic-shell expectation was narrowed to remaining synthetic
surfaces; TV Enter/Back tests no longer depend on an engineering link on landing.
Tests now work with the explicitly started local server via
playwright.local.config.ts. No production tests or UI requirements were weakened.

## Preservation and next step

Original reference files and local credentials were preserved. The loopback
Next dev server is the only service started; no PostgreSQL launcher, migration,
Neon operation, Git push, remote CI or VPS deployment was performed. The website
at ruqio.aliffazmi.com remains unchanged. The dev preview remains running.

Await the user's landing-page review. Adjust this page if requested; do not start
parent-page work until that checkpoint is accepted. This is not S08 sign-off or
production asset approval. See ENG-013 for the current workflow boundary.

## User design/business direction follow-up

Recorded ongoing brand/spacing/content rules in
[the design principles](design/LANDING-CONTENT-AND-DESIGN-PRINCIPLES.md) and AGENTS.md.
Reviewed official Joon, Brili and Habitica landing content for reference. Added
one shared wordmark, removed the unapproved leaf/dot brand variation, refined
EN/BM copy with concrete family examples and clearer parent CTAs, and increased
section breathing room. Six targeted landing checks, lint and types pass after
the refinement. Further wording changes clarify that the local parent entry is
not a claim that unfinished workflows are available. No remote changes occurred.

## Two-leaf identity and Kinderly revision

The user clarified Blooming Seed with two leaves and selected kinderly.my as the
preferred local button/layout reference. A shared original SVG mark is now present
in header/footer. This supersedes the previous text-only fallback. Removed
decorative icons, pill badges, raised shadows, fake app chrome and boxed step
cards; retained purposeful primary/secondary buttons, open numbered sections,
original adventure art and native FAQ. Reviewed the official Kinderly/UrusFamily
landings and rendered both visually; copied no assets, wording or product rules.
See the design principles for reference relationships and current decisions.

The local preview remains http://127.0.0.1:3000. Six responsive/bilingual/accessibility
checks, lint and types passed for the redesign; the loaded-logo regression check
was then added to prevent the reported missing-mark issue. Parent work is paused.

Final local rerun includes the loaded-logo regression: all six landing cases
passed, followed by formatting, zero-warning lint and strict type checks. The
updated preview was inspected visually in Chrome. Changes remain only on the
local feat/local-landing-page branch; no push or deployment occurred.
