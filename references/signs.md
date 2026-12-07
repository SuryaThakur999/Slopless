# Signs of slop (UI)

Each line: the sign, then the fix. IDs match the scanner where one exists.

## Colour
- UI01 Gradients between hues, or in the purple to pink band: one neutral surface.
- UI02 Gradient or clipped text: solid text colour.
- UI03 Coloured glow shadows and drop shadows: surface steps and a hairline.
- UI04 Blurred blobs and radial washes behind content: plain background or one real visual.
- Neon borders, five tints of one hue for text, every element highlighted: hairlines, three text roles, one accent.

## Type
- UI06 Uppercase labels with wide tracking: sentence case.
- UI07 Weights 800 and 900: 400 to 500, hierarchy by size.
- Mixed number formats, negative tracking on small text, italic for emphasis.

## Icons
- UI05 Emoji as icons, bullets or status: a line-icon set or nothing.
- A sparkle for anything AI: remove, or show what the AI produces.

## Spacing
- UI08 Off-grid values: multiples of 4.
- Rows with different heights, groups closer to neighbours than to their own items, uneven padding in sibling cards.

## Components and layout
- UI10 Pill badge above the headline: remove.
- UI11 Everything a pill: radius by size.
- Equal cards with equal content, rainbow charts, sparklines in every stat card, three or more buttons in the hero, everything stacked and centered.

## Visuals and motion
- Glossy blobs, orbs, stock robots or glowing brains: the product itself or one concrete metaphor.
- Text or fake buttons baked into an image: real text in the page.
- UI09 Decorative pulsing, pinging, bouncing or floating. Parallax with no purpose is a review item, the scanner does not detect it.

## Design floor (scanner, low bar)
- UI12 Text under 4.5:1 contrast (3:1 for large text). Resolves custom properties and hex, rgb and hsl colours. It cannot see images, opacity on parents or the cascade, so a clean result is not proof.
- UI13 Font size under 11px.
- UI14 More than two font families or more than eight font sizes.
- UI15 More than four different corner radii.
- UI16 More than twelve distinct colours.
- UI17 Animation with no prefers-reduced-motion rule.
- UI18 Focus outline removed with no replacement.
