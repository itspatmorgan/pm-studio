---
studioId: yvp7h7pv7azdanpx
title: About this map
---

This prototype maps Design Studio, in Design Studio. It follows the people Studio is for through the work they come to
do, step by step, with the real Studio page beside each step that has one. It's the foundation for designing Studio
with confidence:

- **Adding a feature:** find the journeys it touches, and see the pages it would change before drawing anything.
- **Reviewing and refining:** walk a journey end to end, and write down friction where it happens.
- **Testing:** after a change, walk the journeys it touches, page by page.

It maps the key steps and states of each journey, not every state the app can be in.

## What's here

- **[Information architecture](./information-architecture.mermaid):** every section, the pages in each, and what's
  available from anywhere. Start here for where a page lives.
- **A folder for each journey,** with three things in it:
  - **Map:** a canvas of the steps in order. Each step with a Studio page shows that page live, as it is today.
  - **Journey:** who it's for and what they want, each step with its address, the principles it leans on, the
    friction we know about, and open questions.
  - **Screens:** the Studio pages the journey passes through, in order. Open one to use the page at its width.

## Reading a map

- **A live frame** is the real Studio page at that step, at 1440 wide.
- **A dashed box** is a state of the page before it, such as Compare or an open menu. An address can't open these yet.
- **A gray box** happens outside Studio: in the terminal, with the agent, or in Git. It's named, not drawn.
- **A dotted box** isn't available in this studio, such as Contributors, which exists only in team studios.

## The journeys

| Journey | For | What they want |
| --- | --- | --- |
| [Run a round of a visual](./run-a-round-of-a-visual/map.excalidraw) | A brand creative director | One piece of a project from a first version to a pick, judged as part of its set. |
| [Make and refine a prototype](./make-and-refine-a-prototype/map.excalidraw) | A designer or PM | From an idea to something people can use and discuss, built from the team's components. |
| [Set up a studio](./set-up-a-studio/map.excalidraw) | A studio owner | From nothing to a running studio with their own system and a first prototype. |
| [Join a team's studio](./join-a-teams-studio/map.excalidraw) | A contributor | The team's studio running locally, registered, with a first prototype in the team's system. |
| [Bring in a design system](./bring-in-a-design-system/map.excalidraw) | A design engineer | The team's real components, theme and assets in the studio, documented and the default. |
| [Hand off a prototype](./hand-off-a-prototype/map.excalidraw) | An engineer receiving it | From a link to the flow, its decisions, and the source and system behind each screen. |
| [Find anything](./find-anything/map.excalidraw) | Everyone | Any page in the studio in a few keystrokes. |

Friction marked "to fill from use" in a journey waits for a real run of it.

## What's next

- **Scenes:** named states a page can open into, such as the ⌘K palette, a dialog or Compare, so the dashed steps
  can show their real UI too.
- **Proposals:** a Studio kit for prototypes, kept in step with Studio's own components, so a proposed change can be
  drawn on a map next to the live page it changes.
