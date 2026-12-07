---
name: slopless
description: Finds and removes the usual tells of AI-generated work from websites, app screens, landing pages and written posts. Audits first, fixes in a fixed order, and has a separate checker confirm the result. Use when the user asks to unslop, de-slop, polish or clean up something that looks or reads machine-made (purple gradients, glow, emoji icons, hype-word copy, binary contrasts, em dashes), or asks for a check of a page or draft for those tells. It lists tells and design-floor problems. It never claims to detect whether an AI wrote something.
license: MIT
metadata:
  author: Surya Thakur
  version: "1.1.0"
---

# Slopless

Slop is what you get when a model fills every default. Fix the craft, keep the product. Content, features and section order stay. Colours, spacing, icons, type, words and motion become deliberate.

The scanner finds tells and a few floor problems (contrast, tiny text, sprawl). It cannot prove a page is well designed. The Checker's rubric and a human look cover the rest.

## Setup

`<skill>` is the folder that holds this file. Commands are `node <skill>/bin/slopless.mjs ...` and need Node 18 or newer. Roles are in `<skill>/agents/`, references in `<skill>/references/`.

Rendering a page needs Chrome, Chromium or Playwright. If none can run, say so in the report (checklist item 16) and do not claim the 1280 and 390 px checks.

## Pick the path

- **Detect-only** ("check this", "audit this", "does this have AI tells"): do steps 1 to 4, report the audit and `needs_user`, stop. No Fixer, no Checker, no edits.
- **Writing only** (a post, README, email, UI copy with no layout): use reader, goal and voice traits instead of the five-line direction, run the copy editor, then the Fixer's copy pass only, then the Checker on the copy lines of the checklist.
- **Page or screen**: all steps.
- **A live URL with no code**: `node <skill>/bin/slopless.mjs snapshot <url> page.html`, then work on that copy. Pages built in the browser have no text in the raw HTML until you do this.

## Run it

1. **Rough scan.** `node <skill>/bin/slopless.mjs scan <path> --json`. Keep `score` as `scanner_score_before`. Copy the target untouched as `original`.
2. **Direction.** Read `agents/01-director.md`. After the rough scan, pick the mode (full, polish or none) and write the five-line direction (product, character, world, moments, signature).
3. **Audit.** Read `agents/02-ui-auditor.md` and `agents/03-copy-editor.md` for what the scanner cannot see. Output one audit list and `needs_user`.
4. **Stop and show** the audit and direction unless the user said to just do it. Detect-only ends here.
5. **Fix.** Read `agents/04-fixer.md`. Nine passes, in order: spacing, colour, icons, copy, type, layout, details, visuals, motion. Finish a pass across the whole screen before the next. Record `edited_by` for each change.
6. **Check.** A different agent, or at least a fresh context, runs `agents/05-checker.md`. It never edits, and it refuses to run if it made any of the edits. It reports the scanner result and the rubric score separately.
7. **Second round.** On fail the Fixer fixes only the open list and a fresh Checker runs again. Stop after two rounds and report what remains.
8. **Report** the direction, a line per pass, claims removed that need the user's confirmation, the scanner result, the rubric score and the checker's verdict.

One agent can play all five roles in order. Say so in the report: the separation is weaker, and the checker step must be a fresh context that did not make the edits.

## Rules of thumb

- Do not invent facts, numbers, quotes or testimonials. Unverifiable claims are asked about, then removed or made specific.
- Preserve the writer's voice in copy. Minimum effective edit.
- One bright element per screen. Quiet chrome.
- A clean screen that fits any product is the next template. End with something only this product has.
- Never edit a good screen just to change it. Say "no slop found" and stop.

References: `references/signs.md`, `references/tokens.md`, `references/copy-patterns.md`, `references/checklist.md`, `references/handoffs.md`.
