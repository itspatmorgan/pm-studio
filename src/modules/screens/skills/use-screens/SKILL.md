---
name: use-screens
description: Show a page of this studio live on a canvas or in a document as a screen, such as when mapping Studio's own journeys.
---

Read this module's [README](../../README.md).

1. Find the page's address by opening it in the running studio. Use a real, stable address with real content. Check it
   doesn't fall back to "Page not found" (some routes exist only in team studios or with a module on).
2. Write the screen beside the canvas that shows it, such as `<journey>/screens/<page-name>.screen`, as
   `{ "address": "/…", "width": 1440 }`, named for the page. List the screens in the prototype's `meta.json` `order`
   in the order the journey reaches them, rather than numbering their names. Run `pnpm studio identify <prototype folder> --yes`
   if the dev server isn't running.
3. Place it with the canvas tools (`artifact` with its path), at a third of its width: 480 × 338 for 1440. Keep a canvas
   to a handful of screens; an overview shows cards of the maps, not their screens.
4. Don't invent a screen for a step with no Studio page (terminal, agent, Git). Draw a plain shape that says where it
   happens. For a state an address can't reach (an open menu, a dialog), draw a dashed shape naming the state.
5. Inspect the canvas: every frame should show its page once loaded.
