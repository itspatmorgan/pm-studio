---
name: reel
description: "A short film of finished work, cut together from recordings of the real thing. One feature on its own is a demo clip. Use it to make a reel in Visuals."
metadata:
  label: Reel
  short: Reel
  group: Website
  formats: video-screen, slide, story
  gives: "A storyboard first, then a rough cut, then the film, recorded from the real product at a screen, wide or tall format. Each round you review is a version."
  ships: "Saved as a film to hosted media, and set on the page that plays it."
---

# Reel

How to make one. [src/platform/modules/visuals/skills/use-visuals/SKILL.md](../../../../platform/modules/visuals/skills/use-visuals/SKILL.md) covers the rest: starting the visual, its versions, and its pick.

Someone meets a reel with the sound off, between other things. In half a minute they should know what was made and want to open it.

## Compose it

- Open on the work at its most striking, already moving. The name and address close it. A film about a tool can open
  instead on a problem anyone can see, and close on the same frame with it solved.
- Give each shot one idea, and hold its payoff for about two seconds. Twenty to thirty seconds is plenty.
- A film about a tool is about what the tool lets someone do. The work open in it is the example: keep the tool on screen, and choose
  one real problem the shots solve together over a list of features.
- Record the real product. Recreate a scene only when it can't be filmed.
- Keep the camera still while the subject is on screen, and keep enough of the product around it to say where you are.
- Caption each shot in one short line, outside the picture, readable at a phone's size. A request made in the tool is a note
  on the picture, in the words anyone would use.
- For a tall film, show the work's phone layout. A cropped desktop can't be read.

## Agree on it in stages

Its versions are its history, in order: each round of the storyboard, then the rough cut, then the film. A stage is made once the one
before is picked:

- **Storyboard**: `import film from '../../hosted-media/films/<visual>-v01.json?url'`, then
  `<Frame format={format}><Storyboard src={film} size={formatOf(format)} /></Frame>`.
- **Rough cut** and **final**: `import film from '../../hosted-media/films/<visual>-v02.mp4'`, then
  `<Frame format={format}><Film src={film} size={formatOf(format)} still={visual.still} label='…' /></Frame>`.

`Film` and `Storyboard` come from `@module/film`. Put a stage's file there with `pnpm film`'s `--to`, which copies what it made into the
prototype and puts a storyboard's pictures inside it: `--to <visual>-v02`. The film's script is in `_film/<visual>/`, beside the visual.

Each round the person reviews is a version, never drawn over: keep its file under its own name (`--to …-v02`), and put what they said about the round before in that version's `direction`. Fixes made before they've seen it
are drawn in place.

Iterate on the storyboard until the story is agreed, and make the film itself only when the person asks for it. A film in
the prototype is hosted media: the dev server uploads it, and merging the version shows it in the published studio, so merge only
when they've said yes.

## Check it

- A still of every second, in each format: nothing half loaded, no stray control or notice, no caption over its subject.
- Any jump of a frame or two where nothing should change.
- It makes sense with the sound off, and from its picture alone.
- The film is under 12 MB for half a minute. If it's much more, look for a shot that never rests.
