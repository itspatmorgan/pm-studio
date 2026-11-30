---
studioId: 261rppvgrs313xkp
title: Hand off a prototype
---

**Persona:** an engineer receiving a prototype. They weren't in the room when it was made, and need to know what to
build, from which components, and what's still undecided.

**Goal:** open a prototype from a link, understand its flow and decisions, and find the source and system behind each
screen.

## Steps

| # | Step | Where | What they do |
| --- | --- | --- | --- |
| 1 | Open the link | A published prototype, or a downloaded HTML file | Land on the prototype or a specific artifact. |
| 2 | Get oriented | The prototype's navigation and canvas | See the screens, documents and diagrams together. |
| 3 | Read the reasoning | A document or brief in the prototype | Find what was decided and what's still open. |
| 4 | Step through views | A view, with its states | Try the interactions and screen widths. |
| 5 | Find the system | The system line under the prototype's title | See which components and tokens the screens use. |
| 6 | Find the source | Copy path, or the repository | Go from a view to its file. |

## Principles it leans on

- **Show real product:** views are built from the team's system, so the hand-off is in the same components.
- **Give people ownership:** everything in a prototype is a file in the repository an engineer can read.

## Known friction

- A downloaded file leaves out the rail, Copy link and the system link, so the system behind a screen isn't reachable.
- Nothing marks a prototype as ready for hand-off, or what changed since the last look.

## Open questions

- Should a prototype carry a hand-off view: the screens in order, their states, and their open questions?
- Should a view show which system components it uses?
