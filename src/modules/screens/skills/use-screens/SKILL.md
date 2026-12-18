---
name: use-screens
description: Show a page of this studio live on a canvas or in a document as a screen, such as when mapping Studio's own journeys.
---

Read this module's [README](../../README.md).

1. Find the page's address by opening it in the running studio. Use a real, stable address with real content. Check it
   doesn't fall back to "Page not found" (some routes exist only in team studios or with a module on).
2. Reuse the page's screen if the prototype has one. Otherwise write it in the folder of the area that owns the page,
   such as `<area>/screens/<page-name>.screen`, as `{ "address": "/…", "width": 1440 }`, named for the page. For a
   state, name it `<page>-<state>.screen` and reach it, in this order of preference, by address (`?mode=source`),
   real content, `width` (390 for a phone), `theme` (`"dark"`), `frame` (`"immersive"` for the page as a visitor to the published studio meets it), or `scene`. A scene the page doesn't declare yet is
   added to the component that owns the state: `useState(() => isScene('<id>'))`, or `defaultOpen={isScene('<id>')}`. Order
   screens with the prototype's `meta.json` `order`, rather than numbering their names. Run `pnpm studio identify <prototype folder> --yes`
   if the dev server isn't running.
3. Place it with the canvas tools (`artifact` with its path), at a third of its width: 480 × 338 for 1440, and 180 × 338
   for a phone. On an area map, give each page a row: as it opens first, then its states, each labeled with the state
   and, below in gray, how you get there. Keep a canvas to a few rows; an overview shows cards of the maps, not their
   screens.
4. Don't invent a screen for a step with no Studio page (terminal, agent, Git). Draw a plain shape that says where it
   happens.
5. Inspect the canvas: every frame should show its page, in its state, once loaded.
6. Run `node src/modules/screens/coverage.ts <prototype folder>` and add screens for the scenes and pages it reports.
