---
studioId: 3e68qxdngwcdmk1x
title: Home
---

Where every visit starts, and what is available from any page: the rail, the ⌘K palette, color mode.

## Pages

| Page | Address | What it is for |
| --- | --- | --- |
| [Home](./screens/home.screen) | `/` | The front page: search, and the way into each section. |

## States to capture

Shown dashed on the map until scenes can open them.

- ⌘K palette: places, then each module.
- Welcome: once per contributor.
- Color mode: light and dark.

## Owner

The app shell (`src/platform/app/shell/`, `src/platform/app/pages/home/`), with the Onboarding module for Welcome (`src/platform/modules/onboarding/README.md`). Modules add their own sections and palette results.

## Journeys through it

- [Set up a studio](../journeys/set-up-a-studio.excalidraw)
- [Join a team's studio](../journeys/join-a-teams-studio.excalidraw)
- [Find anything](../journeys/find-anything.excalidraw)

## Known issues

- Welcome, the palette and color mode are states, not pages, so the map can only name them until scenes exist.
- The palette lists places first, then each module's results; it doesn't search inside documents or pieces yet.

## Open questions

- Should recent items lead the palette before anything is typed?
- What should a returning person see first on Home: their recent work, the board, or search?
