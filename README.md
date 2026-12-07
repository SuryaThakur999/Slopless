<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-on-dark.svg">
    <img src="assets/logo-on-light.svg" alt="Slopless logo" width="72" height="72">
  </picture>
</p>

<h1 align="center">Slopless</h1>
<p align="center"><em>Remove the tells of AI-generated work.</em></p>

<p align="center">
  <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-0ea47a?style=flat">
  <img alt="Node 18, 20 and 22" src="https://img.shields.io/badge/node-18%20%7C%2020%20%7C%2022-3c873a?style=flat&logo=node.js&logoColor=white">
  <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-5b5bd6?style=flat">
  <img alt="Runs for free" src="https://img.shields.io/badge/cost-%240-0ea47a?style=flat">
  <img alt="No API keys" src="https://img.shields.io/badge/no%20API%20keys-%E2%9C%93-5b5bd6?style=flat">
</p>

<p align="center"><sub><a href="#quick-start">Quick start</a> · <a href="#how-it-works">How it works</a> · <a href="#showcase">Showcase</a> · <a href="#two-honest-things-up-front">Honest limits</a> · <a href="#let-claude-do-it">Let Claude do it</a> · <a href="#install-the-skill">Install</a> · <a href="#the-five-roles">Roles</a> · <a href="#what-it-catches">What it catches</a> · <a href="#license">License</a></sub></p>

<p align="center">
  <a href="assets/siesta-dimensions.mp4"><img src="assets/siesta-dimensions.gif" alt="Siesta Homestay website walkthrough with pixel-dimension overlays on page elements" width="100%" /></a>
</p>
<p align="center"><sub><em>My Siesta Homestay site, with on-screen pixel dimensions for key elements. Click for the 15-second screen recording. This is a measurement walkthrough, not a redesign comparison.</em></sub></p>


Slopless is three things in one folder:

1. **A scanner** (`bin/slopless.mjs`, zero dependencies) that finds 33 mechanical patterns in UI code and copy and exits non-zero in CI.
2. **Five agent roles** (`agents/`): Director, UI auditor, Copy editor, Fixer, Checker. The Checker is a different agent, or at least a fresh context, from the one that edited.
3. **A skill** (`skills/slopless/`, one folder that installs on its own) with references for tokens, signs and a checklist.

It needs no API key, no model and no network. The agents are instructions. The scanner is plain Node.

## Quick start

```bash
git clone https://github.com/SuryaThakur999/slopless && cd slopless
node bin/slopless.mjs scan path/to/your/site          # human-readable
node bin/slopless.mjs scan src --json                 # for agents and scripts
node bin/slopless.mjs scan . --md > slopless.md       # for a PR comment
node bin/slopless.mjs scan . --fail-on high           # CI gate
node bin/slopless.mjs snapshot https://your.site page.html   # JS-built pages: save the rendered DOM, then scan it
npm test                                              # 148 tests
```

Needs Node 18 or newer. Tested on Node 18, 20 and 22.

Scans `.html .htm .css .scss .jsx .tsx .vue .svelte .md .mdx .txt`. JSX and TSX are best effort: text in `{...}` expressions is skipped. Copy rules do not run on `.css` and `.scss`. In Markdown, fenced code, blockquotes and inline code are not judged.

Exit codes: `0` ok, `1` a finding at or above `--fail-on`, `2` a usage error (bad flag, missing path, nothing to scan). A gate that cannot run fails loudly and never passes by accident.

## How it works

Four steps. The scanner does step 1 and the first half of step 4 on its own. The agents do the rest.

**1. Scan.** The scanner reads your files and lists every tell with its line, severity and a fix. This is real output on the bakery page in `examples/`:

```text
$ node bin/slopless.mjs scan examples/before.html
examples/before.html
     8  high   UI01 hue-gradient: linear-gradient(135deg, #1a0b3b 0%, #3b1a7a 50%, #7a1a6b 100%)
        fix: One neutral surface. Accent only where it carries meaning.
    11  high   UI02 gradient-text: background-clip: text
        fix: Solid primary text colour. Hierarchy from size, not paint.
    14  high   UI03 colored-glow: box-shadow: 0 0 24px rgba(168,85,247,.8)
        fix: Depth from surface steps and a hairline border. Neutral small shadows on light themes.
...
slopless: 62 findings (17 high, 23 medium, 22 low), score 119
```

**2. Direction.** The Director reads the product and picks full, polish or none, then writes a five-line direction. You approve it before anything changes.

**3. Fix.** The Fixer works through nine passes in order: spacing, colour, icons, copy, type, layout, details, visuals, motion. Claims it cannot verify come back to you as questions.

**4. Check.** A different agent, or a fresh context, re-scans, renders 1280 and 390 px, compares with the original and scores a 12-point rubric. A failed check gets one more round.

Copy goes through the same loop. This is `examples/before.md` and `examples/after.md`, the first lines of each:

```text
Before: Excited to share something big! Here's the thing: I spent six months building an
        AI-powered tool that seamlessly streamlines invoicing.

After:  I built a small tool that sends payment reminders for me. I used to chase four late
        invoices a month by hand, about two hours each time.
```

The after text is written for a made-up example. In a real run the agents never add a number or claim you did not give them.

## Showcase

### My site: annotated measurements and clean views

The top video is a screen recording of my Siesta Homestay site. It shows the same live page first with dimension overlays and then in clean views. It is not a before-and-after redesign. The stills below are frames from that recording, paired as measurement overlay vs clean view so the figures are readable without playing the video.

| Measurement overlay | Clean view from the same recording |
|---|---|
| ![Hero area with dimension overlays](assets/siesta-dimensions-hero-annotated.png) | ![Hero area without measurement overlays](assets/siesta-dimensions-hero-clean.png) |
| ![Room cards with measurement overlays](assets/siesta-dimensions-room-cards-annotated.png) | ![Room cards without measurement overlays](assets/siesta-dimensions-room-cards-clean.png) |
| ![Room details with measurement overlays](assets/siesta-dimensions-room-details-annotated.png) | ![Room details without measurement overlays](assets/siesta-dimensions-room-details-clean.png) |
| ![Booking section with measurement overlays](assets/siesta-dimensions-booking-annotated.png) | ![Booking section without measurement overlays](assets/siesta-dimensions-booking-clean.png) |

### Dimensions visible in the video

These are the pixel labels shown on screen in the recording, not measurements independently taken from the live page. The label refers to the element outlined in that frame.

| Element outlined in the recording | On-screen label |
|---|---:|
| "Siesta" heading | 968 × 46 px |
| Hero image mosaic | 1040 × 320 px |
| Introductory text block | 340 × 26 px |
| Room-card images, first pair | 424 × 330 px and 423 × 330 px |
| Gallery image, shown with different selected panels | 650 × 360 px |
| Room-detail panels, pair | 368 × 398 px and 367 × 398 px |
| Room detail panel | 670 × 508 px |
| Booking form | 1207 × 390 px |
| Check-in date field | 380 × 40 px |
| Booking controls + CTA block | 533 × 105 px |
The supplied video is 1152 × 720 pixels at 60 fps and about 15 seconds long. The static images are representative frames extracted from it. They show which element the overlay labels refer to; they are not claims that every page state has the same dimensions.


The earlier before-and-after video remains in the repo as a separate example. It shows a typical AI first draft alongside the live site and should not be confused with this dimensions walkthrough.

<p align="center">
  <a href="assets/siesta-before-after.mp4"><img src="assets/siesta-poster.png" alt="Siesta site, AI first draft compared with the live site, from the earlier separate video" width="70%" /></a>
</p>

### Scanner demo on a made-up page

A synthetic demo, not a client: a fictional bakery page, before and after one Slopless run.

| Before | After |
|---|---|
| ![before](proof/before-1280.png) | ![after](proof/after-1280.png) |

```
$ node bin/slopless.mjs compare examples/before.html examples/after.html
before: 62 findings, score 119
after:  0 findings, score 0
drop:   100%
```

Mobile (390 px): [before](proof/before-390.png), [after](proof/after-390.png). The full scan is in `proof/scan-before.txt`, made with `node bin/slopless.mjs scan examples/before.html`.

The copy works the same way. `examples/before.md` has 13 findings, `examples/after.md` has none.

## Two honest things up front

- **The scanner finds tells. It cannot prove a page is well designed.** A page can score 0 and still be dull or hard to use. Rules UI12 to UI18 check a floor (contrast, tiny text, sprawl, motion, focus). Hierarchy, rhythm and taste are scored by the Checker's rubric and need a human look. It also never judges whether an AI wrote something.
- **The roles are instructions, not a service.** Nothing runs them for you. The result depends on the model that follows them. One agent playing all five roles works, but the separation between editing and checking is weaker than with separate agents.

## Let Claude do it

Paste this into Claude Code, Codex or any coding agent that can run commands:

```text
Clone https://github.com/SuryaThakur999/slopless and read skills/slopless/SKILL.md first.
Scan <path to my page or draft>, show me the audit and the direction, and wait for my yes.
Then fix it in the nine passes and have a fresh agent check the result.
Do not invent any claim, number or quote. List everything you removed that I need to confirm.
```

You approve the plan before anything changes. Claims the agents cannot verify (counts, "loved by", testimonials) come back as questions, not as edits.

## Install the skill

The folder `skills/slopless/` holds everything the skill needs: `SKILL.md`, `agents/`, `references/`, `bin/` and `src/`.

- **Claude Code.** Copy the folder into `~/.claude/skills/` (all projects) or `.claude/skills/` (one project), then ask it to unslop a page. Example: `cp -r skills/slopless ~/.claude/skills/slopless`.
- **Other agents.** Point the agent at `skills/slopless/SKILL.md` and tell it to read it first. I have only tested the Claude Code install.
- **Cloud and CI.** Add `.github/workflows/slopless.yml`, or use the action: `uses: SuryaThakur999/slopless@v1` with `fail-on: high` (the `v1` tag exists once a release is tagged).
- **Plain terminal.** The scanner works without any agent, as a linter.
- **Without installing.** Paste `agents/05-checker.md`, `references/checklist.md`, `references/copy-patterns.md` and the page into any chat and ask for a check. Without a scanner or renderer, the checker lists what it could not verify.

After editing the sources, run `npm run build:skill`. A test fails when `skills/slopless/` drifts from them.

## The five roles

| # | Role | Does | Never |
|---|---|---|---|
| 1 | Director | Scans roughly, reads the product, picks full, polish or none, writes the five-line direction | Edits |
| 2 | UI auditor | Scanner plus screenshot review, one line per sign | Edits |
| 3 | Copy editor | Scanner plus voice-preserving review, lists claims that need the user | Invents facts |
| 4 | Fixer | Nine passes in order: spacing, colour, icons, copy, type, layout, details, visuals, motion | Marks its own work as checked |
| 5 | Checker | Re-scans, renders 1280 and 390 px, diffs against the original, runs the checklist, scores a 12-point rubric | Edits |

Roles pass one JSON object between them (`references/handoffs.md`), so a run does not depend on a chat transcript. Requests that only ask for a check stop after the audit. Writing-only targets use the copy path. A failed check gets one more round, then the remaining list goes to you.

## What it catches

UI tells: hue gradients, gradient text, coloured glows, blurred blobs and radial washes, emoji icons, uppercase tracked labels, weights 800 and 900, off-grid spacing, decorative pulsing, hero pill badges, everything-is-a-pill.

UI floor: text under 4.5:1 contrast, font sizes under 11px, more than two font families or eight sizes, more than four radii, more than twelve colours, animation with no reduced-motion rule, focus outlines removed.

Copy: hype words and their inflections, throat-clearing, faux insight, weasel attribution, importance puffery, exclamation marks, greeting headlines, unverifiable claims, placeholder data, em dashes, binary contrasts, trailing "-ing" explanations, recap endings, label periods, colon reveals.

`node bin/slopless.mjs rules` prints every rule with its severity.

## What it does not do

- It cannot judge taste, and a clean scan is not proof of good design. It finds patterns and a few floor problems. The agents and a human judge the rest.
- It does not detect whether an AI wrote something and never claims to.
- Layout problems (no focal element, equal cards, weak hierarchy, parallax) need the screenshot review in roles 2 and 5.
- Contrast (UI12) resolves custom properties and hex, rgb and hsl colours. It cannot see images, opacity on parent elements or the full cascade.
- It will not invent a replacement fact. Unverifiable claims are listed for you to confirm or remove.
- Some patterns are fine in context, for example neon glow on a retro arcade page. Silence one line with a `slopless-ignore` comment, optionally followed by rule ids (`slopless-ignore UI03`). `slopless-ignore-next-line` covers the next line, `slopless-ignore-file` the whole file. Or pass `--ignore UI03,UI06`.
- Text inside `<blockquote>`, `<q>`, `<code>`, `<svg>`, elements with the class `review`, `testimonial` or `quote` (or `review-card` and similar), and anything marked `data-slopless="skip"` is treated as other people's words and is not judged. A class such as `hero-quote` is not skipped, because that is your own copy.
- Pages built in the browser (React, Vue) have no text in the raw HTML. Run `slopless snapshot <url> out.html` first (needs Chrome or Chromium).

## Project layout

```
bin/slopless.mjs      CLI
src/                  rules and scanner
agents/               the five roles
skill/SKILL.md        source of the skill entry point
skills/slopless/      the installable skill folder, built from the sources
references/           tokens, signs, copy patterns, checklist, handoffs
examples/             before and after page and post
test/                 slop and clean samples for every rule, CLI and docs checks
proof/                screenshots and scan output from the release run
scripts/              build-skill.mjs
assets/               logo, banner film and social card
```

## License

MIT. Copyright (c) 2026 Surya Thakur.
