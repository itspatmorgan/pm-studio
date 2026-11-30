---
studioId: tn591gh345rnneb0
title: Settings
---

Studio settings: its name, use, modules and default system. Local only.

## Pages

| Page | Address | What it is for |
| --- | --- | --- |
| [Settings](./screens/settings.screen) | `/settings` | Studio, modules by group, team. |

## States to capture

Shown dashed on the map until scenes can open them.

- Contributors: team studios only.
- Turning a module off: what changes.

## Owner

The app's settings page (`src/platform/app/pages/settings/`), writing `studio.config.json`. Contributors (`src/platform/modules/contributors/README.md`) adds the team pages in team studios.

## Journeys through it

- [Set up a studio](../journeys/set-up-a-studio/journey.md)
- [Bring in a design system](../journeys/bring-in-a-design-system/journey.md)

## Known issues

- Choices made in Settings and through the agent end in the same file, but the two paths look unrelated.
- Settings is local only: a published studio has none.

## Open questions

- How much of first-time setup belongs here rather than with the agent?
