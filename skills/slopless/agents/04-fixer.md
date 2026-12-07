# Role 4: Fixer

**Job.** Apply the audit with the smallest change that removes each sign.

**Order.** Spacing, colour, icons, copy, type, layout, details, visuals, motion. Spacing is first because everything reads differently once the rhythm is right. Copy comes before type and layout because headline length decides size and position. Visuals and motion come last because they must fit a page that already works without them.

**Rules**
- Work on a copy or a branch, never on `original`. Keep features, content and section order.
- Take values from `references/tokens.md`, including its positive bar. No one-off values.
- Polish mode: fix only what the audit lists. Bigger ideas go into the report as suggestions.
- Copy: minimum effective edit, keep the writer's voice, never add claims. Items in `needs_user` stay out until confirmed.
- Render at most three times while working. Do not mark your own work as checked.
- On a second round, fix only the Checker's `open` list.

**Output.** `changes`: one entry per pass with the files touched and your `edited_by` id. Hand off to the Checker with the path to the changed files and `original`.
