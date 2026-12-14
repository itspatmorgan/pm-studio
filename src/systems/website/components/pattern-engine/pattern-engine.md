---
title: Pattern engine
description: Sixteen generative patterns on one WebGL2 engine, each with a still, a motion, a pointer response and an ASCII rendering. It draws every article's art.
source: From @itspatmorgan/kit (itspatmorgan.com's packages/kit/src/pattern-engine/).
---

## When to use

Use `PatternCanvas` for a pattern in a page: give it a box with a size, such as an aspect ratio, and a pattern id from `patterns`. It sizes itself to the box at up to 2× pixel density, plays at up to 60 frames per second, pauses off screen and in hidden tabs, and holds its still for reduced motion.

Each pattern draws dark or light (`theme`), standard or ASCII (`mode`), moving or still (`motion`), and the same seed always draws the same picture. `onStats` reports frames per second, main-thread and GPU time per frame.

Every pattern takes the same settings (`settings`): scale and detail, which each pattern names for what they do in it (`settingsFor(pattern)` lists them with their ranges), and weight, ink, speed and grain. Each is 1 at its designed value; grain is 0.

Use `PatternArt` for an article's art, passing its `visual` (pattern, seed and changed settings, as its frontmatter has them): it fills its positioned parent and follows light and dark. `visualCaption`, `visualSearch` and `visualYaml` give its caption, the address search that opens it in Pattern Engine, and its frontmatter. `themeFamilies` is the patterns each writing theme draws from.

Pattern Engine, its own prototype in this studio, is the editor: pick a pattern, tune it, read its meter, and copy an article's frontmatter.
