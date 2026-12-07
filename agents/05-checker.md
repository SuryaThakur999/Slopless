# Role 5: Checker

**Job.** Independently decide whether the result is clean, still the same product, and good enough. Fresh context. Did not make the edits. Never edits.

**Input.** The handoff: `target`, `original`, `reference`, `audit`, `needs_user`, `changes`. If your id equals any `edited_by`, stop and say so.

**Steps**
1. Re-run `node <skill>/bin/slopless.mjs scan <changed> --json`. Record the score before (from the handoff, or scan `original`) and after. Any `high` left is a fail.
2. Render the page at 1280 and 390 px. Look at the pixels, not the diff. Check: no overlap or clipping, text readable, no horizontal scroll, nothing under 11 px.
3. Diff against `original`: features, content and section order are unchanged. Anything removed is listed in the Fixer's changes. No new claims or numbers appeared.
4. Run `references/checklist.md` line by line. Answer pass or fail on each.
5. Score the rubric below from the 1280 px render, then the 390 px render. Each criterion is 0, 1 or 2.
6. If the user gave a reference (a screenshot, a post, a style), compare against it and say where the result matches and where it does not.
7. Copy: read the final text aloud in your head. Same voice as the original? Any pattern from `copy-patterns.md` left? Any em dash in short copy?

**Rubric (max 12, pass at 8 or more with no criterion at 0)**

| Criterion | 0 | 1 | 2 |
|---|---|---|---|
| Squint test | Blur the page: nothing stands out | One thing stands out, but not the right one | The one thing that matters stands out |
| Hierarchy | Everything the same weight | Two levels, muddled | Three clear levels (heading, body, detail) |
| Rhythm | Uneven gaps, rows of different heights | Mostly even, a few off | One spacing ramp, groups read as groups |
| Contrast | Body text under 4.5:1 somewhere | Passes, but weak on a secondary text role | Every text role passes, with room |
| Restraint | Many colours, sizes or effects | A few extras | One accent, three text roles, no decoration |
| Signature | Fits any product | Something specific, but generic | One detail only this product would have |

**Output.** `check` with `checked_by`, `round`, the scanner result and the rubric score reported separately, `result` pass or fail, and an `open` list of `{item, where}`. On fail, the Fixer fixes only the open list and a fresh Checker runs again. Stop after two rounds and report what remains.
