# Landing content and design principles

Persistent user instructions: senior engineering and business judgment, consistent
identity, spacious layout, human-specific content and Malaysian references.
Keep changes local through the landing review checkpoint (ENG-013).

## Identity

The latest user clarification explicitly requests **Blooming Seed with two leaves**.
The earlier text-only fallback is superseded. The original geometric vector is
public/brand/blooming-seed.svg, rendered through the shared Wordmark in header
and footer, with lowercase ruqio. It uses the approved gold/green/navy palette,
no extra dot, and no mascot face or stock icon. Preserve one master asset rather
than making different marks per page. Its geometry is a local interpretation for
review; trademark and production-art approval are separate. Original Claude
reference material remains unchanged.

## Current Malaysian references

| Source                                | Relationship and observation                                                                                                                                                                                                     | Ruqio treatment                                                                                                                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Kinderly](https://kinderly.my/)      | User-selected primary visual reference; Malaysian taska/tadika software rather than a direct household habit competitor. A filled main action, quiet secondary action, spacious hero and illustration establish clear hierarchy. | Use purposeful rounded action buttons, quieter navigation, open spacing and one original illustration. Do not copy its layout, school features, assets, colours, endorsements or wording. |
| [UrusFamily](https://urusfamily.com/) | Direct Malaysian family-task app. Its [about page](https://urusfamily.com/tentang/) identifies a Malaysian operator; the Malay landing page describes recognisable household use.                                                | Keep Ruqio's own household examples and clear parent/child roles. Do not import allowance, pricing, automatic rewards or broader household features.                                      |

Official pages were read; their live desktop landings were also visually inspected
in Chrome. These are editorial observations, not conversion-effectiveness evidence.
The former global references remain historical research, not the current visual
direction. AdabStars/SunnahHome remain unverified names from the old watchlist;
no competitor status or existence claim is inferred from a failed search.

No competitor screenshots, wording, illustrations, testimonials, prices or clinical
claims were copied into Ruqio. No third-party assets or tracking were added.

## Design choices after the user's feedback

- The seed mark is present and consistent; text alone is not treated as the logo.
- Remove decorative badge pills, repeated icon medallions, hard button shadows,
  fake app-window dots, repeated pastel card grids. The latest request explicitly adds one illustrated
  activity-card section; it supersedes the previous blanket removal of cards.
- Keep a clear filled primary action and a soft secondary action, with accessible
  44px minimums. Functional rounded buttons are distinct from decorative pills.
- Let text, whitespace and section rules do the work. The revised hero uses an
  original family scene; household examples now live in illustrated activity cards.
  Keep plain numbered steps and native FAQ.
- Keep Baloo 2/Nunito and the approved Ruqio palette. Parent-led review, real-world
  activity, encouragement and individual pace remain the product rules.
- Explain unfinished availability; no fabricated app screens, medical effects,
  customer counts or production/TV claims. User range remains 4–12, primary 6–9.

Six landing checks pass after the redesign, including EN/BM, 320/768/1440 layout,
keyboard FAQ, anchors, local resources, target sizes and automated WCAG scans.
Lint and types pass. The shared logo gets a loaded-asset regression check.
No parent/backend/gameplay/release scope changed, and nothing was pushed/deployed.

## Latest illustrated-card revision

The user rejected the scenic map hero and requested graphics and hover cards like
those in the Kinderly screenshots. Replaced the map with an original soft 3D
Malaysian family reading/tidying scene. Three matching illustrations show reading,
helping and caring for a plant. This is a supporting visual change, not new
product scope, child avatar art or a claim that the pictured workflows exist.
The older scenic component and original Claude source remain preserved.

Inspected Kinderly's Age groups cards in Chrome and actually hovered Preschool.
Observed a 6px lift, image scale 1.1, 300ms transition and deeper shadow. Ruqio
adapts the principle with a 6px lift, 1.06 image scale and the approved 200ms
transition. Keyboard focus receives equivalent treatment. Reduced motion disables
lift/scale. Native details reveal a practical activity idea by click, touch or
keyboard; essential text never depends on hover.

The desktop header is fixed at widths of 1024px and above. Content/anchor offsets
keep headings clear; mobile retains natural flow. EN/BM copy uses specific daily
situations and acknowledges imperfect routines and trying again, without invented
customers, medical outcomes or automatic rewards. Availability remains explicit.

Original artwork was generated through built-in image_gen, then proportionally
resized/converted to transparent WebP. Four assets total 469,276 bytes, served
locally without third-party requests. Exact prompts and hashes/dimensions are in
[the asset manifest](../evidence/landing-graphics/assets.json) and
[prompt record](../evidence/landing-graphics/prompts.json). Source PNGs are retained
in ignored .local/landing-graphics/source. These are local-review candidates.
