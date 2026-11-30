---
studioId: yvp7h7pv7azdanpx
title: About this map
---

This prototype is where Design Studio's own experience is designed, in Design Studio. It maps how people move through
Studio, one journey for each kind of work Studio exists to support, and it holds proposals for changing that experience
next to the screens they would change. Over time it becomes the record of how the product was designed.

## What it's for

A clear foundation for designing Studio with confidence:

- **Adding features:** place a new feature in the journeys it touches before drawing it, and see what it changes.
- **Reviewing and refining:** walk a journey end to end, and record friction where it happens.
- **Testing:** each journey is a path to walk after a change, step by step at its addresses.

It maps the key states of each journey, not every state the app can be in.

## How it's organized

- **[Overview](./overview.excalidraw):** this document, the information architecture, the map's key, and every
  journey. Light to open: it shows cards, not live pages.
- **[Information architecture](./information-architecture.mermaid):** the sections, the pages in each, and what's
  available everywhere.
- **A folder per journey,** each holding:
  - **Journey:** the persona's goal, the steps with their addresses, the principles a step leans on, the friction we
    know about, and open questions.
  - **Map:** a canvas of the steps in order, with a live screen for each step that has a Studio page.
  - **Screens:** the pages that journey passes through, in order.

The journeys:

- Run a round of a visual: [journey](./journeys/run-a-round-of-a-visual/journey.md), [map](./journeys/run-a-round-of-a-visual/map.excalidraw)
- Make and refine a prototype: [journey](./journeys/make-and-refine-a-prototype/journey.md), [map](./journeys/make-and-refine-a-prototype/map.excalidraw)
- Set up a studio: [journey](./journeys/set-up-a-studio/journey.md), [map](./journeys/set-up-a-studio/map.excalidraw)
- Join a team's studio: [journey](./journeys/join-a-teams-studio/journey.md), [map](./journeys/join-a-teams-studio/map.excalidraw)
- Bring in a design system: [journey](./journeys/bring-in-a-design-system/journey.md), [map](./journeys/bring-in-a-design-system/map.excalidraw)
- Hand off a prototype: [journey](./journeys/hand-off-a-prototype/journey.md), [map](./journeys/hand-off-a-prototype/map.excalidraw)
- Find anything: [journey](./journeys/find-anything/journey.md), [map](./journeys/find-anything/map.excalidraw)

Friction marked "to fill from use" waits for a real run of that journey.

## Three layers

1. **The map: what Studio is.** Each step that has a Studio page shows it live, as a screen:
   the real page at its address and screen width, so the map always shows the current product. Steps outside Studio
   (the terminal, the agent, Git) are plain shapes that say where they happen.
2. **Proposals: what Studio could be.** Views drawn with Studio's own components, placed on a journey next to the
   live frame they change.
3. **Decisions: why it is.** The journey documents.

## What's coming

- **Scenes:** named states a page can open into on demo content, such as the palette, a dialog or the Compare state,
  for the dashed steps an address can't reach.
- **A Studio kit for prototypes:** a prototype system kept in step with Studio's own components, so proposals can be
  drawn next to the screens they change. Prototypes can't import the app's toolkit, by design, so this keeps that
  boundary.
