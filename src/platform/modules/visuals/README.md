# Visuals contract

An optional module for the images a team makes from its design system: link previews, article covers, product scenes, illustrations, cards. Its registered ID is `visuals`; it appears as **Visuals** under Prototype tools in Studio settings, and is on in the starter.

A visual is an artifact of its prototype, beside its views, documents and canvases, with an interface of its own: a page of versions to review, a named format, and a visual type if it has one. Everything around it is the platform's: the prototype, its navigation, Overview and gallery card, who may change it, and Featured. The module adds visuals through one declaration, a [folder artifact](../../context/modules.md#folder-artifacts) (`artifact.tsx`), and a page of a prototype's saved exports.

## The model: prototype, visual, version

A prototype holds visuals, and each visual has versions. These are the names everywhere, in the interface and in code.

```
src/prototypes/ana/launch/
  meta.json
  brief.md
  home.tsx             an ordinary view
  hero/                a visual: one place a picture is used
    v01.tsx            a version: a view drawn at a format
    v02.tsx
  social/              a folder that groups visuals
    announcement/
      v01.tsx
```

```tsx
/** @studio-id txcgzk5n4kcghqpv */
import { Frame, defineVisual } from '@module/visuals';
import { LaunchCard } from '../_components/launch-card';

export const visual = defineVisual({ format: 'card', type: 'project-card', note: 'Bigger, so it reads on a phone' });

export default function Hero() {
  return (
    <Frame format={visual.format}>
      <LaunchCard />
    </Frame>
  );
}
```

- A **visual is a folder** of versions (`v01.tsx`, `v02.tsx`…), named by its folder: `launch-post` shows as "Launch Post". It's renamed, moved, deleted and ordered in the navigation like any folder, with its links kept. It holds only its versions, since the navigation shows it as one row; the build refuses anything else in it. A folder with no versions groups visuals.
- A **version** is a view that exports `visual`, made with `defineVisual`. Each declares its own facts there, so there is no record to keep in step with the files. A prototype's other numbered views (`early/v01.tsx`) aren't visuals: only a folder whose versions declare one is.
- Every version has a permanent ID, as any view does. A link to a visual is a link to its current version: its newest, unless an older one says it's current.

What a version declares (`lib/visual.ts`), read and changed in place by `declaration.ts`:

| Field | What it says |
| --- | --- |
| `format` | The size it's composed at, one of `lib/formats.ts`. |
| `alsoAt` | Other formats the same view draws, laid out with `useFormat(visual)`. Export gives a file for each. |
| `type` | Its [visual type](#visual-types), or left out. A visual's versions all say the same. |
| `note` | Why it was made, in a sentence: usually what someone said about the version before it. |
| `current` | `true` on an older version that stands for the visual in place of the newest. At most one per visual, and never the newest, which is current without saying so. |
| `live` | Where it's in use, such as `'example.com/work'`. At most one per visual. It can be older than the current one while something new is explored. |
| `adjust` | What someone can [set by hand](#adjustments) on its page, by name. |
| `still` | For a moving visual, the moment that tells its story, in seconds: where thumbnails, cards and exports hold it. |

## Formats

`lib/formats.ts` is the list of named canvas sizes, so a visual is composed once and looks the same on a card, on a canvas and in an export. `Frame` lays its children out on the format's exact pixels and scales the whole to the space it's given. `Stage` is a frame with the composition centred and a margin; something larger than the canvas is scaled down whole, never cropped.

A format that needs its own composition, not just another shape, is a separate visual.

## Visual types

A type is a kind of visual a team makes again and again: what it's for, the formats it takes, and how to make it. It's optional. A one-off has none and takes any format.

**A visual type is a skill**, in the Agent Skills format, with this `metadata` (`visualTypes.ts`):

| Field | What it is |
| --- | --- |
| `label` | Its name, such as "Product scene". |
| `short` | Its word in the navigation: "Scene · Launch Post". |
| `group` | What it's for: `Website`, `Writing` or `Social`. New visual groups them so. |
| `formats` | The formats it takes, separated by commas, the usual one first. |
| `gives` | What a person gets back, in a sentence or two. |
| `ships` | Where a version goes when it's put to use. |

The module comes with six, in `skills/`, for every prototype. **A team's own types belong to its design system**: a skill like these in `src/systems/<system>/skills/` is a type for the prototypes that use that system. One named like the module's takes its place, and any metadata it leaves out stays the module's. So a team adds and changes types in its own files, and an update never touches them.

## Reviewing versions

`VisualPage.tsx` is a visual's page, at any of its versions' addresses:

- **The header** names the visual, its type (a link to the type's skill) and its size. Beside them is a chip for each format when it has several, then what can be done with the version: Make current, Put to use, Download and Save to Media, and where the visual is live.
- **The stage** plays the version, with its [playback](#playback) under it when it plays in steps, or two versions side by side.
- **The adjustments** on the right are what can be set by hand in the version showing ([Adjustments](#adjustments)).
- **The versions panel** along the bottom is a filmstrip, as in a photo editor: every version is a card in one row, newest first, with a title bar over its thumbnail. The title bar says whether it's current or live, and a marker there shows its note, the feedback it was made from. Selecting one puts it on the stage, outlined, with **Compare** in its title bar, which starts with the version before it. Any other folds to a strip, one at a time or with **Fold older**, and the browser remembers which. Right-click a version to compare it, make it current, export it, add it to a canvas or copy its link. The panel drags taller, and folds to a line that still steps through the versions, with a preview of the one being pointed at.

← and → go to a newer and an older version, Space plays or pauses, and Esc stops comparing. Everything else is in a menu or a button, since most changes are asked for in the conversation.

**Versions are a history to look back through, not a board to manage.** One is current, and each can say why it was made. There's nothing to approve or reject: feedback goes to the agent, which writes its gist as the next version's note.

**Put to use**, on the current version while it isn't live, copies the job for an agent (`putToUsePrompt` in `shared.tsx`), since moving a drawing into a system or a site is code. Making a version current never changes what's in use by itself.

Only the stage plays. A thumbnail of a version that moves is a picture, so a row of them runs and downloads nothing, and it plays while it's pointed at. Thumbnails and cards show pictures the platform takes ([Covers](../prototypes/README.md#covers)), asked for by `build.ts`. A version with its video's still beside it (`hero-v01.mp4` and `hero-v01.jpg`) is pictured by that still, not by a moment caught while it plays (`atRest`), so nothing changes when the version itself takes over from its picture. Such a version shows its still to anyone who asked for less motion.

### Adjustments

A version can leave parts of its drawing open to setting by hand: how many lines, how heavy, which paper. They change the drawing itself, not a picture of it, so every format and export follows.

```tsx
export const visual = defineVisual({
  format: 'x-header',
  adjust: {
    lines: { group: 'Lines', label: 'How many', value: 54, min: 16, max: 96, step: 1 },
    paper: { group: 'Paper', label: 'Color', value: 'sand', options: { sand: 'Sand', night: 'Night' } },
  },
});

export default function Header() {
  const { lines, paper } = useAdjust(visual);
  …
}
```

- **Whoever draws the version chooses them**, for what's worth trying by eye. `group` is the part of the picture they set, `unit` goes after a number, and `about` says more on hover.
- **They're written as plain numbers and words**, since the file is read, never run. The build refuses anything else, or a value outside its range.
- **The page tells the drawing each value while it's dragged** (`lib/adjust.ts`), and nothing is written until it's saved, as with DialKit in a view. Until then it's kept in the tab, version by version, so looking at another or reloading doesn't lose it. The version's card has a dot, and its thumbnail stays as it's saved.
- **At the top of the panel**, placed as DialKit places them in a view, **Reset** goes back to how the version is saved. **Save** writes the values into the version's file (the `adjust` route, `node/adjust.ts`), where an export, a site and an agent read them, and changes nothing else in it. **Save as** the next version writes a copy with those values and the next number, without the note, `current` or `live` of the one it's from, leaves that one as it's saved, and opens the new one (the `adjust-new` route).
- Files are made from what's saved, so Download, Save to Media and Put to use ask for unsaved changes to be saved or reset first.
- Undo and redo are in the header and on ⌘Z and ⇧⌘Z, for as long as the version is open.
- The panel, its sliders and its choices are the platform's (`Adjustments` in `#studio/ui`), for any page whose work can be adjusted. It shows only where the visual can be changed: in a local studio, to whoever may edit the prototype. A version with nothing to adjust starts with it closed.

### Earlier versions

With [Media](../media/README.md) on, a visual that moves keeps one video online: its current version's. An earlier version's video stays on the computer that made it and plays there as before. Everywhere else, the version shows its still and its note. One that's `live` keeps playing for everyone.

A video stays behind (`node/drafts.ts`) only when its version imports a picture of the same name beside it (`hero-v01.mp4` and `hero-v01.jpg`) and shows that when the video's address is empty, and when nothing else in `src/` names the video. Every other hosted file is online, whichever version uses it.

### Playback

A frame holds the picture and nothing else. A visual that plays in steps hands its playback (title, caption, steps, where it is, how to jump and press) to the frame around it, and the stage draws the controls outside the picture (`Playback.tsx`). The contract is a React context under a shared name (`lib/playback.ts`), so a design system's component meets it without importing this module, and draws its own controls where there's no frame.

## Exporting

`exportPlan.ts` decides the files without a browser: each chosen version at each of its formats, sizes and themes, with a name that says which version it shows (`hero-v03-1120x720-dark@2x.webp`). The Export dialog lists them before anything is drawn. `node/export.ts` then draws each on the view's own page in a window exactly the format's size, and encodes it for the web without metadata: **WebP** (the smallest), **JPEG** (opens anywhere) or **PNG** (lossless).

- **Download** hands the files over, one or a zip, and keeps nothing.
- **Save to Media**, with [Media](../media/README.md) on, writes them to the prototype's `hosted-media/exports/` and records each in its `exports.json` (`saved.ts`): its version, format, type, size, theme, who, when, and a fingerprint of the drawing. A file whose version has been redrawn since is **Out of date** there. The fingerprint is the version's own file without its note, type, `current` and `live`, so changing a component it imports isn't noticed.
- The prototype's [Media](../media/README.md#the-media-page) page lists what's saved and how each file stands, to download or delete (`node/saved.ts`).

A version can be something a picture wouldn't do, such as a video. The module whose library shows it then makes the files (its [`exports.ts`](../../context/modules.md#exports-of-its-own), found by `node/made.ts`), in the types and sizes it offers. The dialog says when a theme can't be made yet and what would change that, and plays the dark version before it's saved.

Exporting works in a studio on this computer. From the command line, beside a running studio:

```sh
node src/platform/modules/visuals/node/export.ts <what…> (--out <folder> | --save) \
  [--type webp|jpeg|png] [--scale 1|2|both] [--theme light|dark|both] [--url http://localhost:5173]
```

`<what>` is a prototype (`ana/launch`), a visual (`ana/launch/hero`) or a version's ID. The browser is the one covers use: `pnpm studio covers --browser` gets one when the computer has none.

## With other modules

Visuals works on its own. It declares what others add in `module.ts` (`worksWith`), asks the platform whether they're on, and never imports them.

| | Without | With |
| --- | --- | --- |
| Media | Download | Save to Media, its files on the prototype's Media page, and cloud marks on cards and versions |
| Canvas | | Add to canvas, on a version's menu: placed whole at its format |

## Library

`@module/visuals` exports `FORMATS`, `formatOf`, `aspectOf`, `Frame`, `Stage`, `defineVisual`, `useAdjust` and `useFormat`. While the module is off, `lib/off.ts` serves the same, so a visual still draws, as an ordinary view. Removing the module is refused while views import it, so delete the visuals first, or turn the module off and keep them.

## Implementation

- `build.ts` reads and validates every visual, places each as a folder artifact, names and sizes its versions for embeds and canvases, and asks for pictures.
- `server.ts` holds the routes. `create-visual`, `make-current`, `adjust`, `adjust-new`, `save` and `remove-saved` are for whoever may change the prototype; `download` and `download-saved` for any contributor.
- `artifact.tsx`, `NewVisualDialog.tsx` and `VisualMenu.tsx` are what the platform's Overview and navigation show of a visual.
- `VisualPage.tsx` is the page, `VersionsPanel.tsx` the panel along the bottom, `VisualAdjustments.tsx` the one on the right, and `Fitted.tsx` a version drawn to fit a box. Both panels' frame is the platform's (`StagePanel`), so they fold and drag like any other.
