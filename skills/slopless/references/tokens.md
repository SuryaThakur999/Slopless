# Tokens

Use these instead of inventing numbers. They are defaults, not a style: tint the neutrals toward the product's world.

**Spacing (px).** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. Everything is a multiple of 4. Inside a group is smaller than between groups. Cards 20 to 24 padding, page edges 24 to 32, dense panels 16. Nav rows 32 to 36 high.

**Colour.** One neutral ramp (background, raised surface, hairline, three text roles). One accent, used rarely: the primary action, the selection, the one number that matters. Hairlines are text colour at 6 to 10% opacity. Accent used as text needs 4.5:1 contrast. Semantic colours (good, error) are toned down. Gradients only as a small tone shift inside one neutral.

**Type.** One family, plus at most one partner (mono for figures, or a display face for large headlines). Weights 400 and 500, 600 at most. Sentence case. Numbers use tabular figures in one format. Tight tracking only on large display text. Desktop headline 40 to 56, mobile 30 to 36, body 15 to 18, nothing under 11 (scanner UI13).

**Radius.** Controls 8 to 10, cards 12 to 16, panels 14 to 20. Inner radius is outer radius minus the padding between them, never under 4.

**Icons.** One set (lucide if the project has none), 16 or 18 px, 1.5 stroke, text-role colour, same box width in every row.

**Layout.** Apps keep real proportions (sidebar 240 to 280, content capped near 1440 to 1600). Landing heroes: an asymmetric split with the visual at least half the width, or text over a large product view. One primary action and at most one secondary.

**Motion.** Only to explain a change. 150 to 250 ms. No infinite loops on decoration.

## Positive bar

A page with no tells can still be weak. These are the floor a finished page meets. The scanner checks the starred ones.

- **Named type ramp.** Five to seven sizes, each with a job (caption, small, body, lead, h3, h2, h1). Reuse them. Eight or fewer sizes in total (UI14*).
- **Spacing ramp.** The list under Spacing, nothing else. Same thing, same size (UI08*).
- **Line length.** Body paragraphs at most 72 characters wide (`max-width: 72ch`), line height 1.5 to 1.6.
- **Targets.** Buttons and links that people tap are at least 44 by 44 px, with 8 px between neighbours.
- **States.** Every interactive element has a hover and a visible keyboard focus state (UI18*). Disabled looks disabled and is not the only cue.
- **Contrast.** Every text role reaches 4.5:1 on its surface, large text 3:1 (UI12*). Secondary text is the first thing to fail.
- **Dark mode.** If the page has one, it is a second ramp with checked contrast, not an inverted copy. If it has none, say so and do not fake one.
- **Text roles.** At most three (primary, secondary, muted).
- **Motion.** A `prefers-reduced-motion` rule wherever there is animation (UI17*).
- **Radius and colour.** At most four radii (UI15*) and twelve colours (UI16*).
