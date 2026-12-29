---
name: film-take
description: Film a prototype or a Studio page from a script and cut the takes into a video, when Film is enabled.
---

Read the module's [README](../../README.md) first, with what past films taught.

1. Agree what the video shows, where it will be seen (wide, screen, square or tall) and how long it runs. Use only real work and true words. With Visuals on, follow its Reel type (`src/systems/uads/skills/reel/SKILL.md`), or Demo clip (`src/systems/uads/skills/demo-clip/SKILL.md`) for one feature in a square, for how to compose it.
2. Write each take in the prototype, as `films/_film/<film>/<name>.take.ts`. Mark the moments an edit will cut to.
3. Write an edit for each shape in `films/_film/<film>/<shape>/index.html`, starting from another film's. Start each shot from a mark with `data-from`.
   Say what happens in each shot with `data-about`, and join shots with `data-enter` only where a cut has a reason (the README's table).
4. **Storyboard**: make it with `--board --add`, look at every picture, and show it. Change it until the person says yes. Don't film before then.
5. **Rough cut**: make it with `--rough --add` and show it, for the pace. Look first at the `<shape>-rough-sheet.jpg` it names for pages still loading, steps that did nothing and controls that aren't part of the story, and read the problems it prints. Change it until they say yes.
6. **Film**: only when they ask for it, make it with `--final --add`, and look at its stills in every shape, with closer ones around each cut. They choose any music and approve it.
7. Once they approve the film itself, export it from its version, in light and dark if it's shown in both. Dark is filmed then, so have them watch it before it's saved. Then `--clear` its footage. Never post a film.

With Visuals on, the stages are versions of one Reel or Demo clip visual, so show them there, and take a comment on one as its direction. Without it, send the files.
