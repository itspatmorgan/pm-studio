---
name: reel
description: "A short film of finished work, cut together from recordings of the real thing. One feature on its own is a demo clip. Use it to make a reel in Visuals."
metadata:
  label: Reel
  short: Reel
  group: Video
  formats: video, video-screen, video-tall
  ask: "Make a 30-second reel of Rua dos Azulejos for the home page."
  gives: "A storyboard first, then a rough cut, then the film, recorded from the real product at a screen, wide or tall format. Each round you review is a version."
  ships: "Saved as a film to hosted media, and set on the page that plays it."
---

# Reel

How to make one. The [use-visuals skill](../use-visuals/SKILL.md) covers the rest: starting the visual, its versions, and its pick.
A design system that has a skill with this one's name overrides it for its projects.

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

- **Storyboard**: `<Frame format={format}><Storyboard format={format} film={visual.film} /></Frame>`.
- **Rough cut** and **final**: `<Frame format={format}><Video format={format} film={visual.film} label='…' /></Frame>`.

Each version's `defineVisual` names its files, one for each format it ships at: `film: { video: '/films/<film>/wide-board.json' }`,
then `wide-rough.mp4`, then `wide.mp4`. A round kept under its own name has that in its file's, such as `wide-rough-v03.mp4`.

Each round the person reviews is a version, never drawn over: name its storyboard after it (`make.ts <film> --board --as v02`, then
`wide-board-v02.json`), and put what they said about the round before in that version's `direction`. Fixes made before they've seen it
are drawn in place.

Iterate on the storyboard until the story is agreed, and make the film itself only when the person asks for it. Drafts stay on this
computer. Save a stage (`node src/modules/visuals/node/export.ts <version's ID> --save`) once it's worth keeping, and always
the film once it's approved. Saving shows it in the published studio, so do it only when they've said yes.

## Check it

- A still of every second, in each format: nothing half loaded, no stray control or notice, no caption over its subject.
- Any jump of a frame or two where nothing should change.
- It makes sense with the sound off, and from its picture alone.
- The film is under 12 MB for half a minute, and never over 25. If it's much more, look for a shot that never rests.
