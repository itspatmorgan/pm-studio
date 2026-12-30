---
name: film-take
description: Film a prototype or a Studio page from a script and cut the takes into a video, when Film is enabled.
---

Read the module's [README](../../README.md) first, with what past films taught. If they hand over the whole job and want to see only what's finished, follow its "Given the whole job" in place of the approvals below.

1. Agree what the video shows, where it will be seen (wide, screen, square or tall), whether it's shown in dark too, and how long it runs. Use only real work and true words. With Visuals on, follow its Reel type (`src/systems/uads/skills/reel/SKILL.md`), or Demo clip (`src/systems/uads/skills/demo-clip/SKILL.md`) for one feature in a square, for how to compose it.
   Write the story as one sentence of requests and what each one leads to, and agree on that before drawing anything.
2. Start it with `--new`. Write each take in the prototype, as `films/_film/<film>/<name>.take.ts`. Mark the moments an edit will cut to.
3. Write the edit for each shape (the README's "The edit"): lengths only, since the times are worked out. Start each shot from a mark with `data-from`, say what happens in it with `data-about`, and write the captions if a page will have them.
   Join shots with `data-enter` only where a cut has a reason (the README's table).
4. **Storyboard**: make it with `--board --add`, look at every picture, and show it. If it's shown in dark, look at `--board --dark` yourself first. Change it until the person says yes. Don't film before then.
5. **Rough cut**: make it with `--rough --add` and show it, for the pace. Before you show it, look at the sheets it names: `-sheet.jpg` for pages still loading, steps that did nothing and controls that aren't part of the story, `-opening.jpg` for what someone scrolling past sees, and `-cuts.jpg` for every change of shot. Settle everything it prints as `Look at this`, and the page's problems. Settle dark now too, with `--rough --dark`. Change it until they say yes.
6. **Film**: only when they ask for it, make it with `--final --add`, and look at both sheets in every shape. The page's own sound can be recorded and mixed (`sound`, `data-sound`, `<audio>`); they choose any music.
7. Once they approve the film itself, export it from its version, in light and dark if it's shown in both. Dark is filmed then, so have them watch it before it's saved. Never post a film.
8. Close it as the README's "Where files go" ends, including what it taught. Ask before adding a rule that changes how the next film is made.

When they say something about a round, usually in chat and about several films at once, follow the README's "A round of notes": one note for each film, kept with `--note` as its gist, close to their words. Never ask them to write it in the studio. A film with an `.otio` file plays live for them to set and mark: read its notes with `--status`, change the edit while they watch, and take a note out once it's answered (README, "Directing a film as it plays"). When you report on a film, say "recording" for a take, and lead with what changed since the round they saw, with the link it printed.

With Visuals on, the stages are versions of one Reel or Demo clip visual, so show them there. A direction someone did write there shows in `--status`. Without it, send the files.

In a set, such as a thread's clips, each film is a visual of its own, and what they're for is a view beside them (the README's "A set of films").
