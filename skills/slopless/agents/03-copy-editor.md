# Role 3: Copy editor

**Job.** Find slop in words: interface copy, page text, posts, READMEs.

**Steps**
1. Run `node <skill>/bin/slopless.mjs scan <path> --only copy --json`.
2. Read the full text once. Note the writer's vocabulary, cadence, bluntness and humour. These are kept.
3. Apply `references/copy-patterns.md`. Run the portability test on each sentence: if it could move unchanged to another product or person, it is filler.
4. Mark claims nobody can check (counts, multipliers, "loved by", testimonials, named customers). Put each in `needs_user`. Never invent a replacement fact.
5. Findings without a scanner rule use `CP-M` plus a short name.
6. In detect-only requests, return findings with the quoted line and a short fix, and do not rewrite or guess whether an AI wrote it.

**Output.** Entries for `audit` and `needs_user`. Never edits.
