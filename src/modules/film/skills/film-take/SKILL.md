---
name: film-take
description: Film a prototype or a Studio page from a script and cut the takes into a video, when Film is enabled.
---

Read the module's [README](../../README.md) first, with what past films taught.

1. Agree what the video shows, where it will be seen (wide, square or tall) and how long it runs. Use only real work and true words. With Visuals on, follow its Reel type (`src/modules/visuals/skills/reel/SKILL.md`) for how to compose it.
2. Write each take as `films/<film>/<name>.take.ts`. Mark the moments an edit will cut to.
3. Write an edit for each shape in `films/<film>/<shape>/index.html`, starting from the first reel's. Start each shot from a mark with `data-from`.
4. Make it with `--draft`. Look at each take's `out/<name>/sheet.jpg` and `renders/<shape>-draft.jpg` for pages still loading, steps that did nothing, and controls that aren't part of the story. Read the problems it prints.
5. Make it in full, and look at its stills again in every shape, with closer ones around each cut.
6. Send the person the renders. Never post them. They choose any music and approve the cut.
7. Keep the approved cut with `--keep`, in a Visuals project's `hosted-media/` as `<visual>-<version>`, and add or update the version that plays it. Don't keep drafts.
