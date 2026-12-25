---
studioId: yvp7h7pv7azdanpx
title: Start here
---

This is the living documentation of Design Studio, made in Design Studio. It's where to come to understand Studio as
a system: what it's made of, how the parts connect, and how people move through it.

It isn't a prototype of an idea, like the others here. Most of what it shows is Studio itself: the frames on its maps
are real pages of this studio, running as they are today. When Studio changes, they change with it.

![How Design Studio fits together](./how-it-fits-together.tsx)

## Three ways in

- **See the whole.** [How it fits together](./how-it-fits-together.tsx) is the parts and what each does for the others. The
  [information architecture](./information-architecture.mermaid) is where every page sits.
- **Follow a person.** Each [journey](#journeys) takes one kind of person through one piece of work.
- **Look closely at one area.** Each [area](#areas) has its pages side by side, with notes on what they're for.

## Journeys

A journey is one canvas: who the person is and what they want, the steps in order, the principles it leans on, and
where it still rubs.

- [Make and refine a prototype](./journeys/make-and-refine-a-prototype.excalidraw): a designer or PM.
- [Set up a studio](./journeys/set-up-a-studio.excalidraw): a studio owner.
- [Join a team's studio](./journeys/join-a-teams-studio.excalidraw): a contributor.
- [Bring in a design system](./journeys/bring-in-a-design-system.excalidraw): a design engineer.
- [Hand off a prototype](./journeys/hand-off-a-prototype.excalidraw): an engineer receiving it.
- [Find anything](./journeys/find-anything.excalidraw): everyone.

## Areas

Studio is built and shipped by area, and each area is owned by a module.

| Area | What it covers | Owner |
| --- | --- | --- |
| [Home](./home/map.excalidraw) | Featured work, search, and what's in reach from any page | App shell, Prototypes, Onboarding |
| [Prototypes](./prototypes/map.excalidraw) | The gallery, a prototype's Overview, and its views, canvases, documents, diagrams and visuals | Prototypes, with its file types |
| [Systems](./systems/map.excalidraw) | Design systems: overview, libraries, theme, assets, components | Systems |
| [Documentation](./documentation/map.excalidraw) | The Manual for people, and context and skills for agents | Documentation |
| [Settings](./settings/map.excalidraw) | The studio's name, use, modules and default system | App settings, Contributors |

An area has a **Map** (its pages live, with their key states), **Notes** (what it's for, its addresses, and what's
still open) and **Screens** (each page at full size, ready to use).

## Reading a map

- **A live frame** is the real page. Select it on a canvas, or open it, to use it.
- **"Only in a local studio"** marks something you see while working, such as source or dials. A published studio
  leaves it out.
- **A dashed box** is a page or state no screen shows yet.
- **A gray box** happens outside Studio: in the terminal, with the agent, or in Git.
- **A dotted box** isn't available in this studio, such as Contributors, which exists only in team studios.

## A working document

The notes keep their known issues and open questions on purpose. Studio is still being designed, and this is where
that happens: an area's map is the place to compare its pages, spot what's off and test a change against the journeys
that pass through.

`node src/modules/screens/coverage.ts src/prototypes/patrick/design-studio` lists the pages and states no screen shows
yet. Next is a Studio kit for prototypes, kept in step with Studio's own components, so a proposed change can be drawn
beside the live page it changes.
