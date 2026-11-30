---
studioId: p63xp3ef75wp8qe6
title: Bring in a design system
---

**Persona:** a design engineer or system maintainer. They own a product's React components and theme, and want
prototypes to be built from the real thing.

**Goal:** get the team's system into the studio, with its components, theme, assets and guidance documented, and make it
the default for new prototypes.

## Steps

| # | Step | Where | What they do |
| --- | --- | --- | --- |
| 1 | Start from Overview | `/systems`, then a system's Overview | Use the prompt builder to tell the agent the source and the goal. |
| 2 | Assess | The agent, with the curation record | Inventory the source, its dependencies and gaps, and agree an import plan. |
| 3 | Create or adapt the system | The agent (`pnpm studio create-system`) | Make a new system, or adapt a starter in place. |
| 4 | Import | The agent | Bring in components, theme tokens, fonts, logos and images. |
| 5 | Document components | `/systems/<id>/<component>` | Each component gets a page with live examples. |
| 6 | Verify in a prototype | A representative prototype | Build one screen with the system, in every color mode it supports. |
| 7 | Make it the default | `/settings`, or the agent (`pnpm studio configure --system`) | New prototypes use it from now on. |
| 8 | Retire the starters | The agent | Archive or remove example systems once nothing depends on them. |

## Principles it leans on

- **Declare what the system provides:** screen widths, color modes and theme are declared in `system.ts` and
  validated.
- **Build with parts that compose and grow:** a system is components, tokens, assets, context and skills that
  prototypes and modules draw on.

## Known friction

- Assessment and import are long agent sessions; the Overview shows where curation stands, but not what's in progress.
- A system's context and skills shape what the agent builds, but they aren't visible next to the prototypes they affect.

## Open questions

- Should a system's Overview show which prototypes use it and which would break on a change?
- How should a team see the gap between the imported system and production?
