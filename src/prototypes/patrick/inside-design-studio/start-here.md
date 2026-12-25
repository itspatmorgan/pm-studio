---
studioId: yvp7h7pv7azdanpx
title: Start here
---

This is where I work on Design Studio itself. It's for three things: understanding how the system fits together,
explaining it to someone else, and improving its key screens and journeys.

The frames on these canvases are real pages of this studio, running as they are today. When Studio changes, they change
with it.

## Understand it, or explain it

- [How it fits together](./how-it-fits-together.tsx): the parts, and what each does for the others. Pick one to talk
  through it.
- [Information architecture](./information-architecture.mermaid): where every page sits.

## Work on a journey

A journey is one canvas: who the person is and what they want, the steps in order, the principles it leans on, and
where it still rubs. Start here when the question is how the steps add up.

- [Make and refine a prototype](./journeys/make-and-refine-a-prototype.excalidraw): a designer or PM.
- [Set up a studio](./journeys/set-up-a-studio.excalidraw): a studio owner.
- [Join a team's studio](./journeys/join-a-teams-studio.excalidraw): a contributor.
- [Bring in a design system](./journeys/bring-in-a-design-system.excalidraw): a design engineer.
- [Hand off a prototype](./journeys/hand-off-a-prototype.excalidraw): an engineer receiving it.
- [Find anything](./journeys/find-anything.excalidraw): everyone.

## Work on a screen

Start with an area when the question is about one page, or how its states compare.

| Area | What it covers | Notes |
| --- | --- | --- |
| [Home](./home/map.excalidraw) | Featured work, search, and what's in reach from any page | [Notes](./home/notes.md) |
| [Prototypes](./prototypes/map.excalidraw) | The gallery, a prototype's Overview, and its views, canvases, documents, diagrams and visuals | [Notes](./prototypes/notes.md) |
| [Systems](./systems/map.excalidraw) | Design systems: overview, libraries, theme, assets, components | [Notes](./systems/notes.md) |
| [Documentation](./documentation/map.excalidraw) | The Manual for people, and context and skills for agents | [Notes](./documentation/notes.md) |
| [Settings](./settings/map.excalidraw) | The studio's name, use, modules and default system | [Notes](./settings/notes.md) |

An area's **Map** puts its pages and their key states side by side. Its **Notes** say what each page is for, what's
wrong with it and what's undecided. Its **Screens** open each page at full size.

## Making a change

1. Find the screen on its area's map, and the journeys that pass through it.
2. Try the idea as a view beside that area's screens, so it can sit on the map next to the live page.
3. Check it against each journey it touches.
4. Once it's built into Studio, the live frames show it. Remove the view, and update the notes.

A drawn view can't use Studio's own components yet, because they belong to the platform. Until there's a copy for
prototypes, a proposal is an approximation of Studio's look.

## Reading a canvas

- **A live frame** is the real page. Select it on a canvas, or open it, to use it.
- **"Only in a local studio"** marks something you see while working, such as source or dials. A published studio
  leaves it out.
- **A dashed box** is a page or state no screen shows yet.
- **A gray box** happens outside Studio: in the terminal, with the agent, or in Git.
- **A dotted box** isn't available in this studio, such as Contributors, which exists only in team studios.

`node src/modules/screens/coverage.ts src/prototypes/patrick/inside-design-studio` lists the pages and states no screen shows
yet.
