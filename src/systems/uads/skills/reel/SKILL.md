---
name: reel
description: "A short video of finished work, cut together from recordings of the real thing. One feature on its own is a demo clip. Use it to make a reel in Visuals."
metadata:
  label: Reel
  short: Reel
  group: Website
  formats: video-screen, slide, story
  gives: "A storyboard first, then a rough cut, then the video, recorded from the real product at a screen, wide or tall format. Each round you review is a version."
  ships: "Saved as a video to hosted media, and set on the page that plays it."
---

# Reel

How to make one. [src/platform/modules/visuals/skills/use-visuals/SKILL.md](../../../../platform/modules/visuals/skills/use-visuals/SKILL.md) covers the rest: starting the visual, its versions, and putting one to use.

Someone meets a reel with the sound off, between other things. In half a minute they should know what was made and want to open it.

## Compose it

- Open on the work at its most striking, already moving. The name and address close it. A video about a tool can open
  instead on a problem anyone can see, and close on the same frame with it solved.
- Write it first as one sentence of what's asked and what follows: each request has to be the reason for the next shot. If a shot needs
  explaining, its request is wrong.
- Give each shot one idea, and hold its payoff for about two seconds. Twenty to thirty seconds is plenty.
- A video about a tool is about what the tool lets someone do. The work open in it is the example: keep the tool on screen, and choose
  one real problem the shots solve together over a list of features.
- Record the real product. Recreate a scene only when it can't be filmed.
- Keep the camera still while the subject is on screen, and keep enough of the product around it to say where you are.
- Caption each shot in one short line, outside the picture, readable at a phone's size. A request made in the tool is a note
  on the picture, in the words anyone would use.
- For a tall video, show the work's phone layout. A cropped desktop can't be read.

## Agree on it in stages

Its versions are its history, in order: each round of the storyboard, then the rough cut, then the video. A stage is made once the one
before is approved:

- **Storyboard**: every shot, with what happens in it and the page's caption for it.
- **Rough cut**: small and choppy, for its pace.
- **Final cut**: the video.

`pnpm film <video> --board --add` makes a stage and its version together; `--rough` and `--final` do the same. The video's script is in `_film/<visual>/`, beside the visual.

Each round the person reviews is a version, never drawn over: `--add` gives it its own file, and `--note "…"` keeps what they said about the round before as the new version's `note`. Fixes made before they've seen it
are drawn in place.

Iterate on the storyboard until the story is agreed, and make the video itself only when the person asks for it. A video in
the prototype is hosted media: the dev server uploads it, and merging the version shows it in the published studio, so merge only
when they've said yes.

## Check it

- A still of every second, in each format: nothing half loaded, no stray control or notice, no caption over its subject.
- Every cut, up close (`-cuts.jpg`): any jump where nothing should change, or between two pictures of nearly the same size.
- In dark as well, if it's shown there, before the final cut is made.
- It makes sense with the sound off, and from its picture alone.
- The video is under 12 MB for half a minute. If it's much more, look for a shot that never rests.
