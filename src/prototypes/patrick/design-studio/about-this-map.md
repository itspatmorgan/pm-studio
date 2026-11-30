---
studioId: yvp7h7pv7azdanpx
title: About this map
---

This prototype maps Design Studio, in Design Studio. It's organized the way Studio is built and shipped: by area, each
owned by a module, with every page shown live as it is today. Journeys follow people across those areas, as a
supporting layer.

Use it to design Studio with confidence:

- **Adding a feature:** open the area it belongs to, see its pages and states, and check the journeys that pass through.
- **Reviewing and refining:** look at an area's pages side by side, and its known issues and open questions.
- **Testing:** after a change, walk the area's pages and the journeys that use them.

It covers each area's pages and key states, not every state the app can be in.

## Areas

Each area has a **Map** (its pages live, in the order you move between them, and its key states), **Notes** (what
it's for, its pages and addresses, its owner, known issues and open questions) and **Screens** (its pages, each opened
at full size and usable). Every Studio page has one screen, in the area that owns it.

| Area | What it covers | Owner |
| --- | --- | --- |
| [Home](./home/map.excalidraw) | Home, and what's available from any page: the rail, the ⌘K palette, color mode | App shell, Onboarding |
| [Prototypes](./prototypes/map.excalidraw) | The gallery, and a prototype's views, canvases, documents and diagrams | Prototypes, with its file types |
| [Systems](./systems/map.excalidraw) | Design systems: overview, libraries, theme, assets, components | Systems |
| [Documentation](./documentation/map.excalidraw) | The Manual, and context and skills for agents | Documentation |
| [Settings](./settings/map.excalidraw) | The studio's name, use, modules and default system | App settings, Contributors |

The [information architecture](./information-architecture.mermaid) shows how the areas connect.

## Journeys

Each journey follows one kind of person through one piece of work, across areas, on one canvas: the persona and goal,
then the steps in order (each an area's screen, or a box where the step happens outside Studio, with what the person
does under it), then the principles it leans on, its known friction and its open questions.

- [Make and refine a prototype](./journeys/make-and-refine-a-prototype.excalidraw): a designer or PM.
- [Set up a studio](./journeys/set-up-a-studio.excalidraw): a studio owner.
- [Join a team's studio](./journeys/join-a-teams-studio.excalidraw): a contributor.
- [Bring in a design system](./journeys/bring-in-a-design-system.excalidraw): a design engineer.
- [Hand off a prototype](./journeys/hand-off-a-prototype.excalidraw): an engineer receiving it.
- [Find anything](./journeys/find-anything.excalidraw): everyone.

## Reading a map

- **A live frame** is the real Studio page, at 1440 wide.
- **A dashed box** is a state an address can't open yet, such as a dialog or the palette.
- **A gray box** happens outside Studio: in the terminal, with the agent, or in Git. It's named, not drawn.
- **A dotted box** isn't available in this studio, such as Contributors, which exists only in team studios.

## What's next

- **States everywhere:** the Prototypes map shows each page's states as live screens, using scenes (a state a page opens into from its address) and a dark or phone screen where they matter. Home, Systems, Documentation and Settings follow once that reads well. `node src/modules/screens/coverage.ts src/prototypes/patrick/design-studio` lists the states each page shows and the scenes no screen opens yet.
- **Proposals:** a Studio kit for prototypes, kept in step with Studio's own components, so a proposed change can be
  drawn on an area's map next to the live page it changes.
