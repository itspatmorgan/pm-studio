---
studioId: net79pqbd1efjsns
title: Documentation
---

The Manual for people, and the context and skills that guide agents.

## Pages

| Page | Address | What it is for |
| --- | --- | --- |
| [Manual](./screens/manual.screen) | `/documentation/manual` | The Manual's overview. |
| [Chapter](./screens/chapter.screen) | `/documentation/manual/prototypes` | A Manual chapter. |
| [Context & skills](./screens/context.screen) | `/documentation/context/platform.core` | Guidance for agents, by owner. |

The Manual explains any studio. A prototype that explains this one, such as this map, declares itself a guide and is listed at the foot of the Manual's navigation.

## States to capture

Shown dashed on the map until scenes can open them.

- Editing a chapter: local only.

## Owner

The Documentation module (`src/platform/modules/documentation/README.md`). Manual chapters live in `src/platform/modules/documentation/pages/`; context and skills stay with their owners.

## Journeys through it

- [Set up a studio](../journeys/set-up-a-studio.excalidraw)

## Open questions

- Should a Manual chapter link to the live page it explains, as a screen?
