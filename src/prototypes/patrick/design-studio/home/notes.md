---
studioId: 3e68qxdngwcdmk1x
title: Home
---

Where every visit starts, and what is in reach from any page: navigation, search and color mode.

## Pages

| Page | Address | What it is for |
| --- | --- | --- |
| [Home](./screens/home.screen) | `/` | Search, a link to each section, and Featured: the prototypes this studio leads with. |

## States

| State | How you get there | How the screen reaches it |
| --- | --- | --- |
| [On the published site](./screens/home-immersive.screen) | Open the published studio | Frame `immersive` |
| [While you work](./screens/home-with-rail.screen) | Run the studio locally | Frame `studio` |
| [Search](./screens/search.screen) | ⌘K, or search in the navigation | Scene `command-palette` |
| [Dark](./screens/home-dark.screen) | Your device's setting, or the toggle | Theme |
| [Phone](./screens/home-phone.screen) | A 390-wide screen | Width |

Welcome, which opens once for each contributor in a local studio, has no screen yet, so it's dashed on the map.

## Two frames

A studio is shown in one of two frames. While you work, the rail stays beside every page. On the published site a page fills the window under one small floating bar, so a visitor sees the work first. `studio.config.json` says which is used where.

## Owner

The app shell (`src/platform/app/shell/`, `src/platform/app/pages/home/`), with the Prototypes module for Featured (`src/prototypes/featured.json`) and Onboarding for Welcome (`src/platform/modules/onboarding/README.md`). Modules add their own sections and palette results.

## Journeys through it

- [Set up a studio](../journeys/set-up-a-studio.excalidraw)
- [Join a team's studio](../journeys/join-a-teams-studio.excalidraw)
- [Find anything](../journeys/find-anything.excalidraw)

## Known issues

- Search finds things by name. It doesn't reach inside documents yet.

## Open questions

- Should recent items lead the palette before anything is typed?
- What should a returning person see first on Home: their recent work, Featured, or search?
