# ENG-013 — Local product UI review checkpoints

The latest user instruction supersedes the earlier push/deploy cadence for new
product UI work. Develop and test on a local feature branch; show the working
landing page before beginning parent pages. TV/child follows parent later.
Do not push to main, run remote CI or deploy this work during local review.
Publishing remains a separate user-authorized step after checking.

The public landing route is an informational S04 presentation slice, consistent
with the approved brand/UI specifications and Claude MVP design reference. It
does not waive S08 gates or authorize gameplay, protected writes or speculative
business rules. Parent APIs and authentication architecture remain unchanged.

Use the existing Baloo 2/Nunito local fonts, central brand tokens, shared Button
and locale action. Add scoped landing styles, semantic sections, native FAQ
interaction and EN/BM copy. Public navigation emphasises the parent entry point;
engineering surface links are not the landing navigation. Existing surface routes
remain available directly for engineering verification.

The original decorative SVG is concept artwork, derived from the approved scenic
and seed/leaf visual direction. It records no progress, grants no reward and is
not a production asset catalogue approval. Keep the supplied original HTML intact.
Preview controls must work without client-localStorage business logic or identity.

Use the loopback dev preview and existing browser checks for fast iteration.
Tests must target the configured base URL and actual application controls, not
Next.js development tooling. No database/runtime work is required for this page.
