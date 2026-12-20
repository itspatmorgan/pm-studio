# Screens

A screen is a live frame of a page in this studio, at a screen width. It's a small file in a prototype,
`<name>.screen`, that names an address:

```json
{ "address": "/prototypes", "width": 1440, "scene": "new-prototype", "theme": "dark", "studioId": "…" }
```

`scene`, `theme` and `frame` are optional. Without them, the page opens as it loads: in the viewer's own mode, and in
the frame the studio declares where it runs (`studio.config.json` `frame`). `"local": true`
marks a state only a local studio has, such as the New prototype dialog, source editing or the DialKit panel. A
published studio shows "Only in a local studio" in its place, since its page would load without the state.

On a canvas (or in a document) a screen shows that page as it is now, inert, scaled to the box and cropped at its
height, like a view. Opened, it is the page itself, usable, framed at its width. It exists so Studio's own journeys
can be mapped in Studio with the real product beside documents, diagrams and notes, and stay current as Studio
changes.

It can also be a tile on the Featured board (Visuals), where its peek lets the page be used.

## Contract

- **One screen per page or state, kept with the area that owns it.** A screen names a page, or a page in one of its
  states, not a step. Other canvases, such as a journey's map, place that same screen rather than a copy.
- **States are live.** A state is reached by its address where the page reads one (`?mode=source`), by content (a lofi
  view, a view that uses DialKit), by `width` (a phone at 390), by `theme`, or by `scene`. A scene is a state a
  component declares with `isScene('<id>')` (`src/platform/app/shell/scenes.ts`, a lab change): the frame opens with
  `?studio-scene=<id>`, and the component starts in that state, such as `useState(() => isScene('new-prototype'))`.
  `theme` adds `?studio-theme=light|dark`, which sets the mode for that page load and saves nothing, and `frame` adds
  `?studio-frame=studio|immersive`, which shows the page with the rail or alone with the immersive bar
  (`src/platform/app/shell/frame.tsx`) and changes no one's choice. A state none of
  these reach gets a scene before it is drawn.
- **Still on a canvas.** As with views, the canvas asks every item but the selected one to hold still. A screen holds
  once its page has settled: at least 6 seconds after it loads, nothing marked busy (`aria-busy`, a preview not
  ready), and no new frames, requests or animation frames for two checks a second apart, or 20 seconds at most.
  Holding finishes animations on their way somewhere (a canvas fading in), pauses loops, and holds timers and
  animation frames in the page and every frame inside it, with `installStillness` from `#studio/runtime`. Selecting
  the screen, or opening it, releases it. Documents keep screens live.
- **Scaled with zoom.** The frame is scaled with CSS `zoom`, not a transform: in a transformed frame, a dialog's
  backdrop blur draws as mirrored tiles.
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
Held, a settled screen costs almost nothing at rest (the Prototypes map, 14 screens and 35 frames, went from a fully
busy main thread to under a tenth of a second per ten), but loading and panning still cost more than views, since
every frame is a full page to lay out and composite.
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
| `coverage.ts` | `node src/modules/screens/coverage.ts <prototype folder>`: each page's states, dark and phone coverage, and the declared scenes no screen opens (exits 1 if any) |

## Upstream candidate

Team-owned. It generalizes as is: any studio can map its own pages and journeys. Scenes and the address theme are
platform changes (`src/platform/app/shell/scenes.ts`, its use in `appPrefs.ts`, `vite-preview-theme-plugin.js`, the
New prototype dialog, the prototype actions menu and the command palette), listed in this studio's `AGENTS.md` under
Lab changes to the platform. Upstream, more components would declare scenes as maps need them.
