---
studioId: d6n01ezadhzng7b4
title: Prototypes
---

The gallery of prototypes, and a prototype with its artifacts: views, canvases, documents and diagrams.

## Pages

| Page | Address | What it is for |
| --- | --- | --- |
| [Gallery](./screens/gallery.screen) | `/prototypes` | Every prototype, with search and the system filter. |
| [Canvas](./screens/canvas.screen) | `/prototypes/y8knn3kz54v0mvyb` | A prototype opens on its first artifact. |
| [View](./screens/view.screen) | `/prototypes/y8knn3kz54v0mvyb/artifacts/k62efqd419gm2pww` | An interactive screen in its system. |
| [View source](./screens/view-source.screen) | `/prototypes/y8knn3kz54v0mvyb/artifacts/k62efqd419gm2pww?mode=source` | The file, editable in place. |
| [Document](./screens/document.screen) | `/prototypes/wdq1dvkwc87m4g9e/artifacts/yvp7h7pv7azdanpx` | Markdown with embeds. |
| [Diagram](./screens/diagram.screen) | `/prototypes/wdq1dvkwc87m4g9e/artifacts/9xsy17g37vgaf5db` | Mermaid, zoomable. |

## States to capture

Shown dashed on the map until scenes can open them.

- New prototype: dialog.
- … menu: rename, duplicate, download, archive.
- DialKit panel: on a view.
- Lofi: rough, grayscale.

## Owner

The Prototypes module (`src/platform/modules/prototypes/README.md`), with the file types it hosts: View, Canvas, Document, Diagrams and DialKit, each with its own README under `src/platform/modules/`.

## Journeys through it

- [Make and refine a prototype](../journeys/make-and-refine-a-prototype/journey.md)
- [Hand off a prototype](../journeys/hand-off-a-prototype/journey.md)
- [Join a team's studio](../journeys/join-a-teams-studio/journey.md)

## Known issues

- A prototype opens on its first artifact, so its address lands on a canvas or view rather than a page about the prototype.
- A downloaded prototype leaves out the rail, Copy link and the system link, so the system behind a screen isn't reachable.
- Nothing marks a prototype as ready for hand-off, or what changed since the last look.

## Open questions

- Should a prototype have a page of its own: its screens in order, its states, and its open questions?
- Should a view show which system components it uses?
