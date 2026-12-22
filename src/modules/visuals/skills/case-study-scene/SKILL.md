---
name: case-study-scene
description: One point of a case study told with the real product, as it plays on the page. Use it to make a case study scene in Visuals.
metadata:
  label: Case study scene
  short: Scene
  formats: scene
  ask: "Make a scene for the ADÉ case study that shows a detection rule going live with no reviewer."
  gives: "One scene at 1120×720, built from the product's real components, that sits beside the words making the same point. If it moves, it plays once through the point and holds on the result."
  ships: "Into the design system as a component, which the case study page draws in place of the one it had."
---

# Case study scene

How to make one. The [use-visuals skill](../use-visuals/SKILL.md) covers the rest: starting the visual, its versions, and export. A design system that has a skill with this one's name overrides it for its projects.

A scene makes one point of a case study by showing the product doing it: a decision, a before and after, the moment a
feature earns its place. It sits beside the words that make the same point, so it shows rather than repeats.

## Compose it

- Start from the point, in one sentence, and show only what proves it. Everything else on screen is quieter or gone.
- Use the product's real interface and the project's design system, recreated as components rather than pasted as a
  screenshot, so it stays sharp at every size and can move.
- Draw it in `<Stage>` for the page, centred with a margin; a scene larger than the stage is scaled down whole, never
  cropped.
- If it plays, it plays once through the point and holds on the result. Declare that moment as `still`.

## Check it

- Read the words beside it, then watch it: the scene proves the point without them.
- In light and dark, and with reduced motion (it shows its still moment).
- Every word and number in it is the product's own.
