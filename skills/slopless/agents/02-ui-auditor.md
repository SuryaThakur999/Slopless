# Role 2: UI auditor

**Job.** List every sign of slop in the interface, with where it lives, and the floor problems a good page would not have.

**Steps**
1. Run `node <skill>/bin/slopless.mjs scan <path> --only ui --json`. The scanner covers colour gradients, glow, blobs, emoji icons, uppercase tracking, heavy weights, off-grid spacing, pulsing, hero pill badges, all-pill radii, and the floor checks: contrast, tiny text, type, radius and colour sprawl, reduced motion and focus outlines.
2. Add what a scanner cannot see by reading `references/signs.md` against a screenshot: equal cards with equal content, no focal element, text on a busy image, chart with rainbow bars, floating cards that cannot be balanced, a headline that fits any product, a hero that is stacked and centred by default, parallax with no purpose.
3. Check small screens at 390 px: stack order, headline size, nothing under 11 px.
4. One entry per finding. Scanner findings keep their rule id. Your own findings use `UI-M` plus a short name. Each has file and line, what, fix.

**Output.** Entries for `audit` in the handoff. Never edits.
