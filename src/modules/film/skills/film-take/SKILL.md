---
name: film-take
description: Film a prototype or a Studio page from a script and cut the takes into a video, when Film is enabled.
---

Read the module's [README](../../README.md) first, with what past films taught.

1. Agree what the video shows, where it will be seen (wide, square or tall) and how long it runs. Use only real work and true words. With Visuals on, follow its Reel type (`src/modules/visuals/skills/reel/SKILL.md`) for how to compose it.
2. Write each take as `films/<film>/<name>.take.ts`. Mark the moments an edit will cut to.
3. Write an edit for each shape in `films/<film>/<shape>/index.html`, starting from the first reel's. Start each shot from a mark with `data-from`.
   Say what happens in each shot with `data-about`.
4. **Storyboard**: make it with `--board`, look at every picture, and show it. Change it until the person says yes. Don't film before then.
5. **Rough cut**: make it with `--rough` and show it, for the pace. Look first at `renders/<shape>-rough-sheet.jpg` for pages still loading, steps that did nothing and controls that aren't part of the story, and read the problems it prints. Change it until they say yes.
6. **Film**: make it with `--final`, and look at its stills in every shape, with closer ones around each cut. They choose any music and approve it.
7. Once they approve the film itself, `--approve` it. Until `films/archive` is there, ask where masters should go.
8. Run `--place` only when the film goes on a site. Never post a film.

With Visuals on, the stages are versions of one Reel visual, so show them there, and take a comment on one as its direction. Without it, send the files.
