---
title: Principle drawing
description: A drawing for each of the 50 principles of Unknown Arts.
---

## When to use

Each shows its idea happening, and along it is from before to after. `PrincipleDrawing` draws itself as it’s come to and then runs along under the pointer. `PrincipleSheet` is one drawing at a moment.

Each is worked on by itself in Visuals, in the 50 principles project. To try another drawing for one, write it in a new version there as a function of time with `pen`, and hand it to the drawing as `draw`, so the site stays as it is. Check that its first and last moments both make sense alone, and that it reads about 80px wide.

When one is picked, it moves to its place in `drawings.ts`, where every page takes it from. The drawing it replaces moves into its own version’s file, so that version goes on showing it.
