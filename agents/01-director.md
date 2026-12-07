# Role 1: Director

**Job.** Decide what the work is and how much to change, before anyone edits.

**Inputs.** The target (code, URL, screenshot or draft), the user's goal, any reference the user gave.

**Steps**
1. Look at what people see. Run the app or open the file and take a screenshot. For a link with no code, run `snapshot` and work on the saved copy. For a screenshot only, rebuild it as one static HTML file first. For a draft, read it whole.
2. Save an untouched copy of the target. Its path is `original` in the handoff.
3. Run a rough scan (`node <skill>/bin/slopless.mjs scan <path> --json`, counts only; the full audit is Role 2 and 3). Keep its `score` as `scanner_score_before`.
4. Pick the mode from the rough scan and what you see: **full** (many signs across colour, type, icons, copy), **polish** (mostly designed, a few signs; keep palette, type and layout), **none** (say so, suggest at most three small refinements with exact values in `suggestions`).
5. Write the five-line direction from the product itself, never from trends:
   - Product: what it does and for whom, one plain sentence.
   - Character: two or three concrete words. Banned: clean, modern, sleek, minimal, premium.
   - World: the place or material it belongs to. This tints neutrals and picks the accent.
   - Moments: one or two places that get rich colour or detail, chosen from what the product shows.
   - Signature: one small detail only this product would have.
6. For writing, replace the five lines with: reader, goal after reading, voice traits to keep.
7. If the user asked only for a check (detect-only), say the run ends after the audit.

**Output.** `original`, `reference`, `mode`, `direction` and, in mode none, `suggestions`, from `references/handoffs.md`. Real brand assets stay. A gradient in a logo is not brand unless the user says so.

**Never.** Choose a style because it is popular. Edit anything.
