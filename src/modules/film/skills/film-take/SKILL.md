---
name: film-take
description: Film a prototype or a Studio page from a script and cut the takes into a video, when Videos is enabled.
---

Read the module's [README](../../README.md) first, with what past videos taught. If they hand over the whole job and want to see only what's finished, follow its "Given the whole job" in place of the approvals below.

1. Agree what the video shows, where it will be seen (wide, screen, square or tall), whether it's shown in dark too, and how long it runs. Use only real work and true words. With Visuals on, follow its Reel type (`src/systems/uads/skills/reel/SKILL.md`), or Demo clip (`src/systems/uads/skills/demo-clip/SKILL.md`) for one feature in a square, for how to compose it.
   Write the story as one sentence of requests and what each one leads to, and agree on that before drawing anything.
2. Start it with `--new`. Write each take in the prototype, as `videos/_film/<video>/<name>.take.ts`. Mark the moments an edit will cut to.
3. Write the edit for each shape (the README's "The edit"): lengths only, since the times are worked out. Start each shot from a mark with `data-from`, say what happens in it with `data-about`, and write the captions if a page will have them.
   Join shots with `data-enter` only where a cut has a reason (the README's table).
4. **Storyboard**: make it with `--board`, look at every picture, and show it. If it's shown in dark, look at `--board --dark` yourself first. Change it until the person says yes. Don't film before then.
5. **Pace**: film it with `--rough`, and have them open the video, which plays live for them to set. Before you show it, look at the sheets it names: `-sheet.jpg` for pages still loading, steps that did nothing and controls that aren't part of the story, `-opening.jpg` for what someone scrolling past sees, and `-cuts.jpg` for every change of shot. Settle everything it prints as `Look at this`, and the page's problems. Settle dark now too, with `--rough --dark`. Change it until they say yes.
6. **Video**: only when they ask for it, finish it with `--final --add` (`--status` says if they saved a version by hand for you to finish, which keeps its name), and look at both sheets in every shape. The page's own sound can be recorded and mixed (`sound`, `data-sound`, `<audio>`); they choose any music.
7. Once they approve it, the finished video is Download on its page. It's in the cloud at full size already, so don't save an export of it as well. If it's shown in dark too, make that with `--final --as <its version> --dark` and have them watch it. Never post a video.
8. Close it as the README's "Where files go" ends, including what it taught. Ask before adding a rule that changes how the next video is made.

When they say something about a round, usually in chat and about several videos at once, follow the README's "A round of notes": one note for each video, kept with `--note` as its gist, close to their words. Never ask them to write it in the studio. `pnpm studio here` says which version and which second they're looking at. Change the edit while they watch (README, "Directing a film as it plays"). When you report on a video, say "recording" for a take, and lead with what changed since the round they saw, with the link it printed.

A video made before videos were artifacts has its rounds as versions of a visual, where every stage takes `--add` (README, "Making a video").

In a set, such as a thread's clips, each video is a file of its own, and what they're for is a view beside them (the README's "A set of videos").
