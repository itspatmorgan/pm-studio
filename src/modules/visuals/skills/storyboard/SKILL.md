---
name: storyboard
description: "A story told from start to finish by a project's own scenes, with its words. Use it to make or change a case study's storyboard in Visuals."
metadata:
  label: Storyboard
  short: Storyboard
  formats: storyboard
---

# Storyboard

How to make one. The [use-visuals skill](../use-visuals/SKILL.md) covers the rest: starting the visual, its versions, and its pick.
A design system that has a skill with this one's name overrides it for its projects.

A storyboard holds a story's words and order. Its pictures are the project's other visuals, each made better in versions of its own, and it
shows whichever is picked. Use it when each scene should also stand on its own, such as on a page. When only a film is wanted, use the
[Reel](../reel/SKILL.md) type, whose storyboard is stills of its shots.

## Compose it

- Copy an existing storyboard's file: `defineStory` for the words, written as plain literals, and `StoryOutline` in its `Frame`. Visuals
  draws the board itself, so a storyboard's file holds no layout or styles.
- One idea to a moment: a title, and one line at most. Read the titles alone, in order, and they should tell the story.
- Name a moment's scene by its folder. Leave `scene` out for one still to be made, and the board holds its place.
- What a scene says as it plays (its steps' captions) belongs to the scene. What the moment says about it belongs to the story.
- Pass a scene that plays in steps its system's steps provider, such as `steps={TourHost.Provider}` on its `Stage`, so the board can show
  each step.
- Change the words, the order or which scenes are in as the next version of the storyboard. Change how a scene looks as the next version of
  that scene, never in the storyboard.
- A film of the story comes last, as a Reel made from the picked storyboard.

## Check it

- Every moment shows its scene at the version you expect, and each step's picture shows what its caption says.
- No two moments make the same point, and none needs a fact that comes later.
- Every word and number is true, and is the product's own.
