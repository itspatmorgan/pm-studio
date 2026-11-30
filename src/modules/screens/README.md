# Screens

A screen is a live frame of a page in this studio, at a screen width. It's a small file in a prototype,
`<name>.screen`, that names an address:

```json
{ "address": "/visuals/ade", "width": 1440, "studioId": "…" }
```

On a canvas (or in a document) a screen shows that page as it is now, inert, scaled to the box and cropped at its
height, like a view. Opened, it is the page itself, usable, framed at its width. It exists so Studio's own journeys
can be mapped in Studio with the real product beside documents, diagrams and notes, and stay current as Studio
changes.

## Contract

- **One screen per page, kept with the area that owns it.** A screen names a page, not a step. Other canvases, such
  as a journey's map, place that same screen rather than a copy. A state an address can't reach is drawn, not framed.
- **Addresses stay in this studio.** `address` starts with `/` and is resolved under the studio's base path. It can't
  name another site (`check` in `type.ts`, from `screen.ts`). A query or hash is kept, for pages that read one
  (`?mode=viewer`).
- **Width is the screen width** the page is laid out at, 320 to 3840. On a canvas, the element's size sets the scale
  and the crop.
- **No nesting.** Inside a frame, a screen shows its address instead of the page, so a screen of a canvas never loads
  the canvas's screens. A downloaded prototype has no other pages, so it shows the address too.
- **Inert on a canvas.** The frame takes no clicks and is hidden from assistive technology; open the screen to use the
  page. The canvas's preview admission and offscreen culling apply as to any embed.

## Cost

Each frame boots the whole app, and a page with live previews (a visuals project, a prototype) frames those too.
Keep a canvas to a handful of screens: one map per area or journey, about 10 seconds to fill on the dev server for four
screens, rather than one canvas of every journey (about a minute for 25). An overview canvas should hold cards of the
maps, not their screens. Use plain shapes for steps that happen outside Studio.

## Files

| File | What it does |
| --- | --- |
| `type.ts` | The file type: `.screen`, JSON, embeds on documents and canvases, `check` |
| `screen.ts` | The format: parsing and the problems `check` reports. No imports, so Node loads it |
| `open.tsx` | Icon, `load`, `Page` and `Embed` |
| `load.ts` | Reads the file (dev server, or the bundle), and where a frame may load its page |
| `ScreenFrame.tsx` | The scaled, cropped iframe |
| `ScreenEmbed.tsx`, `ScreenPage.tsx` | On a canvas, and opened |

## Upstream candidate

Team-owned, with no platform changes. It generalizes as is: any studio can map its own journeys. Scenes (named
states a page opens into, such as an open palette or dialog) are the next piece, for steps an address can't reach.
