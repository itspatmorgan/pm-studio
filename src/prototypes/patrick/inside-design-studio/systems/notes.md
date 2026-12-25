---
studioId: 004dwgmq7d3p1bhj
title: Systems
---

Design systems: their overview, libraries, context, theme, assets and component pages.

## Pages

| Page | Address | What it is for |
| --- | --- | --- |
| [All systems](./screens/all-systems.screen) | `/systems` | Every system, on a cover it draws from its own components. |
| [Overview](./screens/overview.screen) | `/systems/h3km0jrgm7p9zny3` | What the system is, what's in it, and the prototypes that use it. While a system is being set up, the prompt builder. |
| [Libraries](./screens/libraries.screen) | `/systems/h3km0jrgm7p9zny3/libraries` | Sources and tools behind the system. |
| [Theme](./screens/theme.screen) | `/systems/h3km0jrgm7p9zny3/colors` | Colors, type, radius, motion and other tokens. |
| [Assets](./screens/assets.screen) | `/systems/h3km0jrgm7p9zny3/icons` | Fonts, icons and images. |
| [Component](./screens/component.screen) | `/systems/h3km0jrgm7p9zny3/components/button` | A component page with live examples. |

## States to capture

Shown dashed on the map until scenes can open them.

- New system: dialog.
- Starter notice: example system.
- Component source: editing.

## Owner

The Systems module (`src/platform/modules/systems/README.md`), and each system's own folder for its content.

## Journeys through it

- [Bring in a design system](../journeys/bring-in-a-design-system.excalidraw)
- [Set up a studio](../journeys/set-up-a-studio.excalidraw)

## Known issues

- Assessment and import are long agent sessions; Overview shows where curation stands, but not what's in progress.
- A system's context and skills shape what the agent builds, but aren't visible next to the prototypes they affect.

## Open questions

- Overview shows which prototypes use the system. Should it say which would break on a change?
- How should a team see the gap between the imported system and production?
