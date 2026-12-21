# Pattern engine

Generative patterns drawn with WebGL2. Every pattern has a still and a motion, answers the pointer, and can be drawn
standard or as ASCII. It draws every article's art, live on the page and as its share image, and Pattern Engine in
Studio is its editor.

```ts
import { createPatternRenderer, patternById } from '@unknown-arts/kit/pattern-engine';

const renderer = createPatternRenderer(canvas, { pattern: patternById('contours')!, seed: 207, theme: 'dark' });
renderer.set({ mode: 'ascii' });
renderer.dispose();
```

## How it runs

- **Art space.** A pattern draws in units where the canvas is 630 tall and as wide as its shape allows, y down. The
  renderer maps that to device pixels, so patterns never handle screens or pixel density. Line widths are in art
  units and stay one device pixel or wider, fading below that, so weight holds at any size.
- **The renderer** (`renderer.ts`) sizes the canvas to its box at up to 2× pixel density, plays at up to 60 frames per
  second, pauses when the canvas is off screen or the tab is hidden, shows the still when motion is off or the reader
  prefers reduced motion, maps the pointer into art space, and reports frames per second, main-thread and GPU time
  per frame (`onStats`).
- **Palettes** (`core.ts`) carry a weight and a gain: light mode draws lines heavier and lifts faint ink more than
  strong ink, so marks on paper hold the weight they have on dark.
- **Shared layers.** Line and tile patterns draw coverage into an ink layer with MAX blending, so crossings read like
  a pen plotter's (`ink.ts`). Long-exposure patterns add hits into a float density layer that maps to ink
  (`density.ts`). Field patterns are one full-screen shader (`fieldPattern` in `core.ts`).
- **ASCII** (`ascii.ts`) is one pass over any pattern's finished image: tone picks a character, and a cell holding a
  clear line gets a line character that follows it. Tone patterns (planet, field) set their own type instead.

## Using it on the site

The engine is general; article art is one use of it. Pick the layer that fits:

- `createPatternRenderer(canvas, options)` runs a pattern on any canvas, for a tool or a page that draws frames on
  its own terms (Pattern Engine's export, contact sheets).
- `PatternCanvas` is that renderer in React, sized to its box.
- `PatternArt` fills its positioned parent and follows the page's light or dark mode. Use it for any pattern on a
  page: a section background, a card, a hero. `colors` sets paper and ink per mode when it sits on another surface,
  `fps={30}` saves power behind content, `pointer={false}` when it shouldn't react, `motion={false}` for a still.
- `visual.ts` is the article art application on top: the frontmatter format, the theme families, captions and links.

Nothing below `visual.ts` knows about articles, so a new use never has to touch article art, and the reverse.

## Settings

Every pattern takes the same six settings (`Settings` in `core.ts`), each 1 at its designed value: **scale** and
**detail**, which each pattern names for what they do in it (`Pattern.settings`: Levels in Contours, Exposure in the
strange attractor), and **weight**, **ink**, **speed** and **grain**, which work the same everywhere. Scale and detail
can change what a pattern builds, so changing them rebuilds it; the rest are uniforms. `settingsFor(pattern)` lists a
pattern's settings with their ranges, for a tool to draw controls from.

## Article art

`visual.ts` holds an article's art as its frontmatter has it (`version: 2`, pattern, seed, changed settings), the
pattern family each writing theme draws from (`themeFamilies`), the default art for a slug (`articleVisual`), and its
caption, Pattern Engine link and YAML. `PatternArt` draws it on a page, following light and dark.
`scripts/generate-writing-art.mjs` gives articles their art and draws each share image as the dark still.

## Adding a pattern

1. Pick a foundation that is cheap by nature: geometry built once on the CPU, then moved, revealed or lit by the
   shader. Per-frame CPU work stays well under a millisecond.
2. Write it in `patterns/` as a `Pattern`: an id, a label, one sentence on its motion, the moment its still is drawn
   at (`stillAt`), what scale and detail mean in it (`settings`), and `create`, which reads `ctx.settings` and returns
   `draw(frame)` and `dispose()`. Patterns that build up (`grows`)
   catch up at once when `frame.still` is set.
3. Add it to `patterns` in `index.ts`, then check it on Pattern Engine in Studio in both themes, standard and ASCII,
   still and moving, and read its meter before it ships.
