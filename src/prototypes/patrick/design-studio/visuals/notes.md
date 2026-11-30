---
studioId: 4qz2s7jx01y6xknt
title: Visuals
---

Brand and creative visuals: projects, their pieces, and each piece's versions.

## Pages

| Page | Address | What it is for |
| --- | --- | --- |
| [All projects](./screens/all-projects.screen) | `/visuals` | Every project, as posters. |
| [Project](./screens/project.screen) | `/visuals/ade` | All pieces, each at its pick. |
| [Piece](./screens/piece.screen) | `/visuals/ade/card/v01` | The stage and the versions panel. |
| [Tune](./screens/tune.screen) | `/visuals/ade/card/v01?mode=viewer` | The plain viewer with DialKit. |

## States to capture

Shown dashed on the map until scenes can open them.

- Compare: C, pinned beside.
- Direction sheet: D, ⌘↵ copies prompt.
- Many versions: folded rejects.
- Board tile: on Home.

## Owner

The Visuals team module (`src/modules/visuals/README.md`). A lab module in this studio, not yet upstream.

## Journeys through it

- [Run a round of a visual](../journeys/run-a-round-of-a-visual/journey.md)

## Known issues

- The agent hand-off goes through the clipboard.
- A piece can't yet say how it's made: recipes (a skill, system assets, a template, checks) would show that.
- Nothing ships from here yet: no export at exact sizes, and no link for sign-off.
- Every real piece has one version, so the versions panel is only ever seen nearly empty.

## Open questions

- Where recipes live: the brand system or the module.
- Whether one piece holds several formats of one idea.
