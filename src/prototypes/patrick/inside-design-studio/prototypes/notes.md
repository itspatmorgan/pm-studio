---
studioId: d6n01ezadhzng7b4
title: Prototypes
---

The gallery of prototypes, and a prototype with its artifacts: views, canvases, documents, diagrams and visuals.

## Pages

| Page | Address | What it is for |
| --- | --- | --- |
| [Gallery](./screens/gallery.screen) | `/prototypes` | Every prototype, with search and the system filter. |
| [Overview](./screens/overview.screen) | `/prototypes/q7s1y5bs2efbmad8` | Where a prototype opens: every artifact as a card. |
| [Canvas](./screens/canvas.screen) | `/prototypes/q7s1y5bs2efbmad8/artifacts/018vfdkf13fhvf0q` | Views, documents and notes arranged together. |
| [View](./screens/view.screen) | `/prototypes/q7s1y5bs2efbmad8/artifacts/eraqz1r5kvftbfjp` | An interactive screen in its system. |
| [View source](./screens/view-source.screen) | `/prototypes/q7s1y5bs2efbmad8/artifacts/eraqz1r5kvftbfjp?mode=source` | The file, editable in place. |
| [Document](./screens/document.screen) | `/prototypes/wdq1dvkwc87m4g9e/artifacts/yvp7h7pv7azdanpx` | Markdown with embeds. |
| [Diagram](./screens/diagram.screen) | `/prototypes/wdq1dvkwc87m4g9e/artifacts/9xsy17g37vgaf5db` | Mermaid, zoomable. |
| [Visual](./screens/visual.screen) | `/prototypes/q7s1y5bs2efbmad8/artifacts/x9reqgeqkr1ge4hg` | A graphic at a set size, with its versions side by side. From this studio's Visuals module. |

A screen, the live frame these maps are made of, is a file type too, from this studio's Screens module. Every link uses an ID that never changes, so renaming or moving something doesn't break it.

## States

Each is a live screen on the map, in the row of its page.

| State | Page | How you get there | How the screen reaches it |
| --- | --- | --- | --- |
| [New prototype](./screens/gallery-new-prototype.screen) | Gallery | New prototype button | Scene `new-prototype` |
| [Dark](./screens/gallery-dark.screen) | Gallery | Mode toggle in the rail | Theme |
| [Phone](./screens/gallery-phone.screen) | Gallery | A 390-wide screen | Width |
| [Prototype actions](./screens/canvas-actions.screen) | Canvas | … beside the title, or right-click | Scene `prototype-actions` |
| [Source](./screens/view-source.screen) | View | Source in the view header | Address, `?mode=source` |
| [Lofi](./screens/view-lofi.screen) | View | `/** @lofi */` at the top of a view | The [lofi fixture](./fixtures/lofi-view.tsx) |
| [DialKit](./screens/view-dialkit.screen) | View | A view that uses `useDialKit` | The [DialKit fixture](./fixtures/dialkit-view.tsx) |
| [Dark](./screens/document-dark.screen) | Document | Mode toggle in the rail | Theme |
| [Phone](./screens/document-phone.screen) | Document | A 390-wide screen | Width |

New prototype, Prototype actions (its full menu), Source and DialKit exist only in a local studio, so their screens are marked `local` and a published studio shows a note in their place. The fixtures are small views kept here so the map can show lofi and DialKit live. Not yet mapped: renaming in place, a prototype card's own menu, an empty gallery and a search with no results.

## Owner

The Prototypes module (`src/platform/modules/prototypes/README.md`), with the file types it hosts: View, Canvas, Document, Diagrams and DialKit, each with its own README under `src/platform/modules/`. Visuals and Screens are this studio's own, in `src/modules/`.

## Journeys through it

- [Make and refine a prototype](../journeys/make-and-refine-a-prototype.excalidraw)
- [Hand off a prototype](../journeys/hand-off-a-prototype.excalidraw)
- [Join a team's studio](../journeys/join-a-teams-studio.excalidraw)

## Known issues

- On a phone, a prototype's section navigation fills the screen, so a document or view is hidden behind it until the navigation is closed (see the Phone screen in the Document row).
- A downloaded prototype leaves out the rail, Copy link and the system link, so the system behind a screen isn't reachable.
- Nothing marks a prototype as ready for hand-off, or what changed since the last look.

## Open questions

- Overview shows everything in a prototype. Should it also say what's decided and what's still open?
- Should a view show which system components it uses?
