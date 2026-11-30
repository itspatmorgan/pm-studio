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

- **[Information architecture](./information-architecture.mermaid):** the sections, the pages in each, and what's
  available everywhere.
- **[Journey map](./journey-map.excalidraw):** the overview canvas, with one lane per journey.
- **Journey documents:** each persona's goal, the steps with their addresses, the principles a step leans on, the
  friction we know about, and open questions.
  - [Run a round of a visual](./journeys/run-a-round-of-a-visual.md)
  - [Make and refine a prototype](./journeys/make-and-refine-a-prototype.md)
  - [Set up a studio](./journeys/set-up-a-studio.md)
  - [Join a team's studio](./journeys/join-a-teams-studio.md)
  - [Bring in a design system](./journeys/bring-in-a-design-system.md)
  - [Hand off a prototype](./journeys/hand-off-a-prototype.md)
  - [Find anything](./journeys/find-anything.md)

Friction marked "to fill from use" waits for a real run of that journey.

## Three layers

1. **The map: what Studio is.** Each step of a journey will be a live frame of the real Studio page at its address and
   screen width, so the map always shows the current product.
2. **Proposals: what Studio could be.** Views drawn with Studio's own components, placed on a journey next to the
   live frame they change.
3. **Decisions: why it is.** The journey documents.

## What's coming

Three platform pieces make the first two layers possible. They're built in this studio first, then proposed upstream.

- **Live frames:** a canvas embed for a Studio address at a screen width. It's read-only, culled offscreen, capped
  like live views, and never nests a canvas inside itself.
- **Scenes:** named states the app can open into on demo content, such as an open menu, a dialog or an empty studio,
  for states an address can't reach on its own.
- **A Studio kit for prototypes:** a prototype system kept in step with Studio's own components. Prototypes can't
  import the app's toolkit, by design, so this keeps that boundary.

Until live frames exist, journey steps are written as addresses you can open.
