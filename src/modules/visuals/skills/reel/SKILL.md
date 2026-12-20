---
name: reel
description: "A short film of finished work, cut together from recordings of the real thing. Use it to make a reel, or a launch or feature clip, in Visuals."
metadata:
  label: Reel
  short: Reel
  formats: video, video-tall, video-square
---

# Reel

How to make one. The [use-visuals skill](../use-visuals/SKILL.md) covers the rest: starting the visual, its versions, and its pick.
A design system that has a skill with this one's name overrides it for its projects.

Someone meets a reel with the sound off, between other things. In half a minute they should know what was made and want to open it.

## Compose it

- Open on the work at its most striking, already moving. The name and address close it.
- Give each shot one idea, and hold its payoff for about two seconds. Twenty to thirty seconds is plenty.
- Record the real product. Recreate a scene only when it can't be filmed.
- Keep the camera still while the subject is on screen, and keep enough of the product around it to say where you are.
- Caption each shot in one short line, outside the picture, readable at a phone's size.
- For a tall film, show the work's phone layout. A cropped desktop can't be read.

## Agree on it in stages

Its versions are its stages, in order (`v01` the storyboard, `v02` the rough cut, `v03` the film), each made once the one before is picked:

- **Storyboard**: `<Frame format={format}><Storyboard format={format} src='/films/<film>/wide-board.json' /></Frame>`.
- **Rough cut** and **final**: `<Frame format={format}><Video format={format} src='/films/<film>/wide-rough.mp4' label='…' /></Frame>`, with a
  file for each format it ships at.

A stage's files are drawn again in place while it's being worked out, so its version stays the same. Two ideas worth comparing are two
films, and two versions. Once the film is approved, put its picture in Git beside the version (`--approve --picture`) and give it to
`Video` as `poster`: it's what the published studio shows.

## Check it

- A still of every second, in each format: nothing half loaded, no stray control or notice, no caption over its subject.
- Any jump of a frame or two where nothing should change.
- It makes sense with the sound off, and from its picture alone.
- The film is under 10 MB for half a minute. If it's much more, look for a shot that never rests.
