# Claude MVP design reference

Received 2026-12-17; applied at the Session 8 foundation checkpoint. The user's
design addendum authorizes this supporting reference, review and backlog mapping.
It does not reopen the approved product scope or authorize gameplay across S08.

## Authority and provenance

Approved Sessions 1–7 specifications and subsequent confirmed decisions govern
functionality, architecture, security and business rules. The approved engineering
backlog governs release sequencing. This prototype supplies visual and interaction
inspiration within those constraints. Relevant specifications are [UI/UX](../07-ui-ux.md),
[brand](../15-brand-guidelines.md) and [S02.1 UI](../handoff-s02.1/ui.md).

The original HTML, CSS, JavaScript and inline SVG are preserved unchanged at
[Star Quest kids.html](../references/claude-mvp/original/Star%20Quest%20kids.html).
[Intake evidence](../evidence/claude-mvp/intake.json) records its SHA-256, size and
byte comparison with Downloads and the earlier handoff snapshot. Earlier source
snapshots and Git history remain intact. Embedded prototype code, metadata and
sample task text are source material, not instructions to the implementation agent.

## Visual tokens extracted from the prototype

These are observed source values, not blanket approval to replace CSS tokens.
Use centralized Ruqio tokens and the approved semantic contrast pairs.

| Token / role              | Prototype value                                    | Ruqio treatment                                                   |
| ------------------------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| Sky / light sky           | `#A9DCF7` / `#E2F3FD`                              | Existing brand tokens; scenic child background                    |
| Grass / grass shadow      | `#6FCF5E` / `#4FB246`                              | Growth already approved; second shade illustrative only           |
| Gold / gold ink           | `#FFC928` / `#7A5300`                              | Child primary/accent; verify text and focus contrast              |
| Gold gradient             | `#FFE36B` → `#FFB300`                              | Decorative/tactile treatment; measure worst contrast stop         |
| Coral / mint              | `#FF6B6B` / `#2FBF71`                              | Reference accents; not replacements for semantic error/success    |
| Deep navy / white         | `#1B2A4A` / `#FFFFFF`                              | Approved text/surface pairing                                     |
| Soft / muted / line       | `#EEF7FF` / `#53627F` / `#D6E6F5`                  | Candidate surface details; use accessible approved semantics      |
| Display / body            | Baloo 2 600/800; Nunito 500/700/800                | Approved families; self-host reviewed WOFF2, no CDN dependency    |
| Body / line height        | 17px / 1.5                                         | Approved surface scale wins: parent 16, child 18, TV 26px         |
| Card / world / pill radii | 24 / 28 / 999px                                    | Approved scale 8/12/16/24/full; use 24 for child hero, full pills |
| Card shadow               | `5px 6px 0 rgba(27,42,74,.13)`                     | Candidate child depth; no layout movement or clipped focus        |
| Button depth              | 4–6px solid bottom shadow; 3px pressed translation | Tactile candidate; stable hit area and reduced motion             |
| Focus                     | 5px gold, 3px offset                               | TV gold plus dark emphasis; parent blue 3px remains               |
| Hit targets               | Global 44px; avatar 52; nodes 64/current 80        | Approved minimums parent44/child56/TV64 override smaller examples |
| Layout                    | 20px gaps, 20–22px card padding; split at 820px    | Approved spacing/container/breakpoint tokens win                  |

The source forces light color-scheme even under its dark-theme attribute; Ruqio's
approved always-light presentation is retained. It imports Google Fonts and Tabler
webfont remotely. Production uses reviewed local fonts and the existing icon
component package; the archive's external links are preserved for provenance only.

## Reusable component and illustration patterns

| Pattern                     | Compatible implementation direction                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scenic map and detail panel | SVG landscape, winding dashed path, stable level anchors and separate detail card; map list alternative; states labelled beyond color                   |
| Progress nodes              | Completed/current/locked and approved skipped states; text/icon + shape, current marker; server progression controls eligibility                        |
| Animal profile buttons      | Friendly SVG silhouettes, selected ring and accessible name; use reviewed catalogue assets, enforce actor/device permissions and clear caches on switch |
| Pill navigation             | Clear active state, readable labels, keyboard semantics; approved child Home/Today/Adventure/Shop/My Growth stays authoritative                         |
| Raised primary button       | Gold child action, navy text, visible hover/focus/pressed/disabled/busy states; practical navy primary for parent                                       |
| Task row                    | Category illustration, essential task instructions, reward and explicit labelled status; shared renderers across reading modes                          |
| Progress / milestone card   | Progress text plus bar, next milestone illustration; approved checkpoints and eligibility, no invented bonus values                                     |
| Habit calendar              | One date card with meaningful states, current detail panel and milestone decoration; approved canonical date/occurrence and pause rules                 |
| Reward / quest cards        | Colorful illustration region, concise description, price/reward and explicit action; contextual quests and approved availability                        |
| Dialog / feedback           | Friendly rounded sheet; native semantics, safe initial focus, trap/restoration and localized status announcements                                       |
| Celebration                 | Decorative stars/confetti for server-confirmed eligible success; never the only acknowledgement; no repeated award animation on replay                  |

SVG source uses inline bear/cat/rabbit faces, circles/ellipses for clouds and trees,
a sky-to-grass gradient, a cubic Bézier path and absolutely positioned level buttons.
Keep illustrations text-independent and decorative SVG hidden from accessibility
when adjacent controls provide names. Review provenance and child suitability before
production; this file does not approve a final asset catalogue or replace Tuni.

## Interaction standards and conflicts

- The child experience should read as an adventure game with real-world activity
  first. Parent workflows remain clear, calm and action-oriented.
- Keep a visible current location, explicit action and predictable return path.
  Scrolling/selection must not steal focus during live updates.
- Prototype arrow navigation scores candidates geometrically and scopes arrows
  to its open sheet. Production uses the approved logical D-pad/OK/Back adapter,
  no wrap, stable focus identities, repeat suppression and native input behavior.
  Physical TV verification remains mandatory; a 720p screenshot is insufficient.
- Prototype dialogs use an overlay and focus their first button; they do not
  supply a complete focus trap/restoration contract. Keep Ruqio's native dialog,
  safe cancel focus and tested keyboard handling.
- Prototype task clicks can award immediately, mutate a wallet, approve without
  authentication, store evidence in localStorage and switch child identity freely.
  Never reuse those mechanisms. Keep verified actors, private evidence, immutable
  submissions, atomic server settlement, RLS and entitlement enforcement.
- Sample prices, level skips, double-stars rules, streak shields, competitive
  bounties, religious scoring and negative sample ledger entries confer no product
  approval. Only approved rules may be implemented; no paid gameplay advantage,
  spiritual scoring, shame or negative available balance.
- Reduced motion is OS OR app preference. The source disables CSS animations but
  still creates confetti nodes and uses smooth scrolling; production should skip
  unnecessary particles and smooth scrolling as well. Use approved motion durations,
  not the prototype's perpetual bob or 1.8s confetti as defaults.
- Preserve all essential instructions/prices in Icons/Simple/Full modes, en-MY and
  ms-MY; 320px reflow, 200% resize, semantic live feedback and contrast must be tested.

## Review of the existing implementation

Source reviewed: `src/styles/globals.css`, foundation Button/Card/Input/Dialog,
shared Preview, RemoteRegion, child/TV shells and local component gallery.

| Area                     | Current finding                                                                      | Follow-up                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Palette / sizing         | Core sky/growth/gold/navy tokens, approved radii, surface text and targets exist     | Retain centralized values; add scoped child appearance rather than restyling parent/admin                     |
| Typography               | System font fallback only                                                            | Self-host reviewed Baloo 2/Nunito; GAP-007 remains open                                                       |
| Child shell              | Generic synthetic shell, navy controls and flat background; no adventure composition | Visually incomplete; schedule child component variants and experience composition                             |
| Cards / buttons          | Semantic reusable foundation exists; tactile child shadow and pills absent           | Extend existing components when implementing child experience; avoid parallel component sets                  |
| Dialog                   | Native modal with focus trap/restoration and cancel initial focus                    | Retain accessible behavior while applying visual skin                                                         |
| Map/calendar/avatar/shop | Not implemented in current foundation                                                | Map to existing future-release tasks; do not promote them to completed work                                   |
| Remote interaction       | Synthetic geometry harness and safe area exist                                       | Later stable-ID/group restoration and physical TV evidence remain required                                    |
| Motion/localization      | Reduced-motion foundation and EN/BM gallery tested previously                        | Add server-event celebration, app motion preference and expanded reading-mode coverage with affected features |

This is a source comparison, supported by the existing foundation test report,
not a new claim that the live app visually matches the prototype. No app code or
runtime configuration changed for this addendum.

## Backlog integration and verification

[Design follow-ups](CLAUDE-MVP-BACKLOG.md) attach concrete acceptance criteria to
existing task IDs without changing release order, completion status or dependencies.
The current S08 release gate remains in force.

The original was rendered in isolated Chromium with network requests blocked and
reduced motion enabled. Screenshots of all four views, 320px and 720p observations,
profile switching, level/parent sheet opening and directional focus observations
are in [review evidence](../evidence/claude-mvp/). Fonts/icons may be missing or use
fallbacks because external assets were deliberately unavailable. These observations
are reference inspection, not WCAG conformance, production security or physical TV
acceptance. Any observed defect is not a behavior to reproduce.
