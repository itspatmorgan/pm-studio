# Visuals

Brand and creative visuals in prototypes, built here first and shaped to move upstream into Design Studio. The full
direction is the Visuals brief (Notion TASK-18). A visual is an artifact of its prototype, beside its views, documents and
canvases, with an interface of its own: a page of versions to review, a named format, and a visual type if it has one.
Export draws picks as web-ready WebP, JPEG or PNG files; finished films are shown as the type Reel ([Films](#films)).

Everything around a visual is the platform's: the prototype it lives in, that prototype's navigation, Overview and gallery
card, who may change it, and Featured on the front page. The module adds a visual through one declaration,
a [folder artifact](../../platform/context/modules.md#folder-artifacts) (`artifact.tsx`), and a page of a prototype's saved exports.

## The model: prototype, visual, version

A prototype holds visuals; each visual has versions. These are the names everywhere: in the interface and in code
(`VisualPrototype`, `Visual`, `VisualVersion`).

A **visual is a folder** of versions in its prototype, named by its folder's name
("missed-threats" shows as "Missed Threats"), so it's renamed, moved, deleted and dragged into the prototype's
order (`meta.json` `order`) in the tree, with its links repaired. A folder that holds no versions groups visuals. A
**version** is a view, and **each version declares its own facts** in its `defineVisual`, as a view declares
`/** @lofi */`: its format, its visual type if it has one, its status and the direction for the next version. There is no list of visuals
and no separate record to keep in step with the files. A prototype's ordinary views can be numbered too (`early/v01.tsx`): only
a folder whose versions declare a visual is one.

Every version has a permanent ID, as any view does, so links survive renames and moves:
`/prototypes/<prototype>/artifacts/<version>`. A link to a visual is a link to its current
pick (its lead version), as its row in the navigation opens. Whoever may change a prototype may change its visuals. A visual
that several prototypes share belongs in the design system instead, under the system's permissions.

```
src/prototypes/patrick/ade/
  meta.json            title, systemId, ownerContributorId, order
  storyboard.excalidraw   a case study's story, slide by slide
  story.md             the same story as a document, written from the storyboard
  brief.md             the facts, the message, the words to use, what's decided
  case-study/          a folder grouping visuals, here one page's
    opening/           a visual: one place a picture is used
      v01.tsx          a version: a view drawn at a format
      v02.tsx          another for the same place
    team-control/
      v01.tsx
```

The [use-visuals skill](./skills/use-visuals/SKILL.md) says what a case study's prototype and a product page's hold. `node/story.ts` writes `story.md` from
`storyboard.excalidraw` whenever the dev server sees the canvas of a prototype that has a story saved (`vite.ts`), and leaves alone a `story.md` someone wrote
themselves.

```tsx
/** @studio-id txcgzk5n4kcghqpv */
import { Frame, defineVisual } from '@module/visuals';
import { SublimeCard } from '@/systems/uads/components/sublime';

export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected', live: 'itspatmorgan.com (Home and Work)' });

export default function AdeCard() {
  return (
    <Frame format={visual.format} className="texture-bg">
      <SublimeCard />
    </Frame>
  );
}
```

- **Live** in `defineVisual` (`live: 'itspatmorgan.com/work'`) marks the version the design system and the site draw now,
  and where: at most one per visual (`build.ts` checks), listed as the visual's `live`. It can trail the pick while a new
  direction is explored. A globe marks it on its card and chip; a visual's page says where it's live, or "v03 is live" on
  the other versions, and offers **Put to use** on a pick that isn't live yet. Its card on Overview reads
  "Picked v04 · v03 live" and offers the same in its menu. Put to use copies the job for an agent (`putToUsePrompt` in
  `shared.tsx`, the use-visuals skill's step 8), since moving a drawing into the system is code. A live version always
  draws what shipped: before anything it draws changes, it gets a copy of its own to draw from (step 6).
- **Status** in `defineVisual`: `status: 'selected'` (picked; at most one per visual) or `status: 'rejected'`, and absent
  while the version is in the running. `direction` is a sentence or two on what the next version should change.
  `declaration.ts` reads and changes these fields in place, for the build and the module's route.
- **Visual types** are the kinds of visual the studio makes again and again: what each is, which formats it may take, and how
  to make it. A type is optional. A one-off or something new has none, takes any format, and shows only its name; when the
  same kind of thing keeps being made, it's promoted to a type (the use-visuals skill). Each visual type is a skill in
  `skills/`, in the Agent Skills format, so an agent finds it by its description and follows it: what it's for, how to
  compose it and how to check it. A visual type's skill carries `label`, `short` (its word in the navigation),
  `group` (what it's for: Website, Writing, Social or Video, `GROUPS` in `visuals.ts`), `formats`, `gives` (what they get back) and `ships` (where its pick goes) in
  its `metadata`, all required; that metadata is what makes a skill a visual type (`visualTypes.ts`), so `use-visuals`
  isn't one. To change a visual type, edit its skill; to add one, add a skill. A design system overrides a visual type
  for the prototypes that use it with a skill of its own of the same name, as any system skill applies to its own
  prototypes; the formats stay the module's. Visuals finds those in the manifest's system content (`instructionsFor` in
  `shared.tsx`), so it needs nothing from the platform for it. The skills
  are read where every module's skills are, in Documentation under Context & Skills: New visual lists the types under their
  groups and links the skill of the one chosen, and a visual's page links its type's. There's no page of types beside
  that to keep in step. The set is the types this studio really makes, each named for what it is rather than how it's
  made: a format no visual uses isn't listed on a type until one needs it, and a group with no types isn't shown. A
  visual with a type names it in every version's `defineVisual` (`type`); one without leaves it out of all of them. "Visual type" is
  the one name for this everywhere: in the interface, the docs, the code (`VisualType`) and the declaration.
- **Formats** (`lib/formats.ts`) are one shared library of named canvas sizes. A view never invents a size. A version
  can be drawn at more than one: `alsoAt` in its `defineVisual` names its other formats (each one its visual type uses, when it has one), and
  the view reads the one it's asked for with `useFormat(visual)`, which reads `?format=` from the view's own address and
  falls back to `format`. The build lists them as the version's `formats` (its `format` first). The visual's page shows
  them as chips beside its size (F steps through them), and export writes a file for each. One view, so a change to
  the composition reaches every format; a format that needs its own composition is a separate visual.
- **Frame** lays its children out on the format's exact pixel canvas and scales it to the space it is given; **Stage**
  is a frame with the composition centred and a margin, for a scene made for a page. A scene has its own natural size,
  so one larger than the canvas inside the margin is scaled down, whole, to fit; it's never cropped.

### Playback

A frame holds the picture and nothing else. A visual that plays in steps hands its playback (title, caption, steps, where it
is, and how to jump or press) to the frame around it, and the stage draws it as a bar of Studio's own outside the picture
(`Playback.tsx`): play, pause or replay (Space), a segment per step that fills and jumps, and the step's caption, labelled as
one, since those words go wherever the visual is used. The contract is a React context under a shared name
(`lib/playback.ts`), so a design system meets it without importing this module, and its code draws its own controls on a page
with no frame. The view reports from its own frame by message, and the page sends back what's pressed. Everywhere else a
visual is shown (a thumbnail, a cover, an export, a canvas) it's the picture alone. The strip's room is always kept, so a
visual keeps its size when its playback arrives.

No new file types: every version is a view (`.tsx`), as the brief decides.

## Files

- `build.ts` reads every prototype's folders in its order and validates each version's declaration (its format, a known visual type
  or none, the same as its visual's other versions, its status), one pick per visual, and nothing but versions inside a
  visual's folder (any other file there would be hidden in the navigation). It places each visual as a folder artifact
  (`folders`: its lead version, name, size and standing), names and sizes every version (`describes`), asks for card
  pictures (`covers`), and puts the index in the manifest as `contributions.visuals`.
- `places.ts` and `node/prototypes.ts` say where a prototype's folder is, for the browser and for Node.
- `vite.ts` serves films at their addresses and puts the saved ones in the published site ([Films](#films)), and keeps a
  case study's `story.md` in step with its storyboard.
- `app.tsx` and `artifact.tsx` add Visuals to the app: the folder artifact, with its page, its card's cover, mark and menu, New
  visual, and what the selection bar on Overview offers, and the Exports page of a prototype that has saved exports.
- **New visual** is under the "+" beside a prototype's Artifacts heading (`NewVisualDialog.tsx`). It asks for a
  short name, a visual type (None to start with) and a format, one the type uses or any. The module's `create-visual` route (only for someone who may change the prototype)
  writes `<visual>/v01.tsx` in a folder named from the name: an empty frame at that format, with its type if it has one and its
  permanent identity (`createResourceId`), in the running. The visual opens, and the prompt asking an agent to draw v01 is copied.
- `VisualMenu.tsx` is what a visual's card on its prototype's Overview adds to the platform's: a cloud at the end once the version it
  shows is saved (words only once it has changed since), and a "…" that reaches the visual (reveal its folder in Finder, download it, save it to the
  cloud, put it to use, feature it, copy a link to its pick). Renaming, moving and deleting are its folder's, in the navigation.
- Cards show a picture of their visual's lead version, at its first format, rather than drawing it live: `build.ts` asks
  for one per visual (`covers`), keyed by the version's drawing (`drawingHash`, so a pick or a direction changes nothing),
  and what the version imports, and `Cover` shows it with the platform's `useCoverPicture`. A
  card without one draws its visual live until it's taken (the Prototypes README, Covers).
- `VisualPage.tsx` is a visual's page, at any of its versions' addresses. It shows the visual in three layers: the header names the visual and holds the
  stage's Tune (which opens the ordinary viewer, `?mode=viewer`, with its DialKit dials, when it has any); the stage
  plays the version, with its **playback bar** under it when it plays in steps ([Playback](#playback)) and an **Add direction** pill for the version on stage: it opens the direction
  sheet (D too), which saves the direction on that version and copies the prompt for the next one, and once written the
  pill shows it. The next version always starts from the one you're looking at, since the agent makes it; the versions panel is the review's control plane, built like an effect chain. A toolbar names
  it and holds a chip per status (In the running, Picked, Rejected) with its count; clicking one shows only those
  versions and clicking it again shows them all, remembered in the browser. Under it the chain runs newest first, each version as a card, a title bar (fold arrow, status, name) over its thumbnail. The
  card on stage carries its tools in its title bar: Pick, Reject and Compare. Cards sit in a row with an even
  gap; a version's direction is a note button in its title bar, read on hover and edited on click, and with a filter on
  the toolbar's count says how many of the versions show. Any version but the one on stage (or a pinned one) folds to a strip with its name on its
  side: the arrow in its title bar points down to fold and right to unfold, clicking a folded strip unfolds it, and rejected
  ones start folded. Right-clicking a version opens it, compares it with the one on stage, folds it, flags it, edits its direction,
  adds it to a canvas, or copies its link. **Add to canvas** (`canvas.ts`, while Canvas is on) lists the
  prototype's canvases and New canvas, which makes "Review" at the prototype's top level; each version lands to the right of
  the last thing added, at its format, so a few added in a row line up to compare. Editing a direction opens a sheet above the panel, where ⌘↵ saves it and copies a
  prompt for the next version, made from that one. The panel opens at 200px and can be dragged from its top edge between
  160px and 360px, kept under 45% of the window. The edge works like the sidebar's (SectionNav): a thin strip that lights
  the border, arrows to step (Shift for more), Home and End for the limits, and Enter or a double-click back to 200px; and it folds to a 32px line that still does the job: the version on stage in a fixed slot
  with its tools (Pick, Reject, Compare), then a chip per version, newest first, which previews on hover, opens on
  click and has the same right-click menu as its card. Everything in the chain is sized from the thumbnails' height,
  so it scales as one visual. Keys: ← newer, → older (skipping rejected versions), P pick, X reject, U back in the running, C compare, D direction, Esc.
  Flags and directions show at once (applied on the page while they're written) and keyboard actions don't animate.
  Statuses read without color, as glyphs (`StatusGlyph` in `shared.tsx`): in the running ○, picked ● with a
  check, rejected ⊘.
- `server.ts` holds the module's routes, on the platform's route contract (`defineRoutes`, see the platform's module
  routes): `create-visual`, `record`, `save` and `remove-saved` for whoever may change the prototype, which each names by
  its permanent ID, and `download` and `download-saved` for any contributor. Each writes through `item.files`, so the platform checks who may change what.
  `record` is the route the panel saves through: it changes one version's status or direction in that version's own
  `defineVisual`, leaving the rest of the file as written, and puts the visual's previous pick back in the running when
  another is picked. `server.test.ts` runs them as the dev server does (`callRoute` from `#studio/server`). An edit to a view rebuilds
  the manifest, as the lofi marker does, so the change shows at once.
- **Performance.** Every live preview is mounted only near the screen and held still (the view module's still embeds)
  unless it is the one being looked at: the stage plays, and a card without a picture plays while pointed at. A moving visual that declares a still moment (`defineVisual({ still: <seconds> })`)
  plays to that moment before its first hold, so a held preview shows the finished frame, not one partway through.
- **Loading.** Until a preview has drawn, `Live` shows a quiet placeholder at the visual's shape, then fades the preview in once it reports ready or an error (the signal Canvas waits on) and the page is idle, since a same-origin preview finishing its first drawing would hold the fade up. It's the platform's
  `LivePreview` (`#studio/ui`), at the visual's format.
- **Export** (`node/export.ts`) draws visuals at their format's exact size and encodes them for the web. `exportPlan.ts`
  decides the files without a browser: each chosen version at each of its formats, in each theme and at each scale
  chosen, named by visual, version, format when there are several, size, then theme and scale when they aren't the
  default (`scenes-team-control-v03-1120x720-dark@2x.webp`), so a file always says which version it shows. A prototype or
  visual stands for the version its card shows (its pick, or its newest while it has none); a version's ID for that
  version. The drawing reads the running studio's published manifest and draws each version on the view's own page, the
  one the app embeds (`previewUrl` from `#studio/server`), in a browser window exactly the format's size, so `Frame` draws
  at scale 1; a moving visual is drawn at its declared still moment. The browser's lossless capture is then encoded with
  sharp (`encode`), the way the site prepares its images: **WebP** at quality 82 (the default, the smallest file, for
  websites), **JPEG** through mozjpeg at 85 with full colour detail (for social posts and link previews, which some apps
  need), or **PNG** lossless at the strongest compression (for slides and editing), with no metadata. What's drawn goes
  one of two places, and the action says which:
  - **Download** hands the files to the browser, one file or a zip (`node/zip.ts`, stored, since images are already
    compressed), and keeps nothing in the studio. The `download` route, for any contributor.
  - **Save to cloud** writes them into the prototype's `hosted-media/exports/`, which Media keeps in the cloud for
    everyone with access to the repository, and records each in the prototype's `exports.json` (`saved.ts`, read by the
    build through `folderArtifact.data`): its version, format, type, scale, theme, size in bytes, when, who, and a fingerprint of
    the version's drawing (`node/drawing.ts`: its source without `status` and `direction`, so picking a version doesn't
    count as a change). A file whose version has been redrawn since is marked **Changed since**, on the Exports page, on
    its card and on its version's card. Saving the same file again replaces it. The `save` route, for whoever may change
    the prototype, while Media is on (the route's `isEnabled('media')`; Visuals never imports Media); with Media off it
    refuses (409) before drawing anything, and `server.test.ts` runs it that way. Without Media there is only Download. `remove-saved` deletes saved files and their entries; Media's cleanup deletes the bucket's copy once nothing reaches it.

  In the app (`exporting.ts`), whatever is selected is exported: on Overview, select cards with their checkbox, ⌘- or
  shift-click, or ⌘A, and the bar that appears offers **Download** and **Save to cloud**; a card's menu and a
  version's right-click menu offer the same for that one, and a visual's header has Download and Save to cloud for the
  version on its stage; the cloud button (`SaveToCloud`) marks that version unsaved, saved, or changed since it was
  saved, by the same fingerprint the Exports page uses. Each opens the **Export dialog** (`ExportDialog.tsx`, `requestExport`), which sets the file
  type, the sizes (1×, 2× or both, as checkboxes) and the themes (light, dark or both), remembered in this browser, and
  below them lists the plan, every file by name and pixel size, before anything is drawn; when saving, its footer says
  how many replace a saved file. The
  Exports page (`SavedExports.tsx`) complements Overview: Overview is for looking at the visuals and choosing what
  to export, the Exports page for the files that came of it, one to a row in a table (visual and version with a small
  picture, format and pixel size, file type and theme, weight, when saved, how it stands), sortable by visual, weight
  or date. How each stands is Changed since, or Media's state through the platform's `useFileStatus` (In the cloud as a
  quiet glyph; Uploading or Not on this computer said), and the header sums them. Filters narrow it to what's changed
  since, or to one visual (`?visual=`, opened by **Show saved files** on that visual's card menu on Overview). Rows are
  selected as Overview's cards are, and a bar downloads them (one file as itself, several as a zip from the
  `download-saved` route, as they were saved) or removes them; each row's menu does the same for one, and opens its
  version. Saving happens where the visual is (Overview, a version's page), not from its files. Saved exports stay out of
  the published site, which shows none of this, except [films](#films). From the command line, `node src/modules/visuals/node/export.ts
  <what…> (--out <folder> | --save) [--type webp|jpeg|png] [--scale 1|2|both] [--theme light|dark|both] [--url]`:
  `--out` is a download to a folder, `--save` saves to the prototype (with no dev server running, `pnpm media push`
  uploads them after). Every export draws from this computer: the routes take the studio's own address and refuse any
  other. The browser it launches is `node/browser.ts`'s: `CHROME_PATH` names one of your own;
  otherwise Playwright's (`pnpm exec playwright install chromium` once, or wherever `PLAYWRIGHT_BROWSERS_PATH` says). Films are the Film module's ([Films](#films)).

## The design system, and where Visuals leaves it

Visuals uses Studio's interface system everywhere except one place.

New visual, the Export dialog, the Exports page and the stage all use Studio's components and tokens: `Button`, `Toggle`, `Kbd`, `Tooltip`, `Dialog` and the shared item pieces.

**The versions panel is the deliberate exception** (`Versions` and the direction sheet it opens, in `VisualPage.tsx`). Reviewing versions is a workflow of its own, dense and keyboard-driven, so the panel keeps its own look, with sizes of its own:

- quiet 20px icon buttons in each version's title bar, and 24px filter chips (Studio's `sm` Toggle, made smaller);
- 11px labels;
- hand-drawn dividers;
- the direction sheet as its own popover, since Studio has none;
- its own picked mark, and context menus without icons.

## Films

A film is a visual like any other: the type **Reel** (`skills/reel/`, a whole project), at `video`,
`video-screen` or `video-tall`, or **Demo clip** (`skills/demo-clip/`, one feature), at `video-square`. Its versions are
its stages, so it's agreed on before it's made: a storyboard, a rough cut, then the film. Each is a view with one component from
the library in its `Frame`:

```tsx
export const visual = defineVisual({ format: 'video', type: 'reel', still: 3, film: { video: '/films/first-reel/wide.mp4' } });

<Storyboard format={format} film={visual.film} />
<Video format={format} film={visual.film} still={visual.still} label='…' />
```

- `Storyboard` draws every shot on one sheet at the film's format, as large as they fit, each with its length and what happens.
  Press one to see it as large as the film; the arrow keys go through them, Escape goes back.
- `Video` plays a film silently, with the player's controls on hover or focus. Someone who asked for less motion sees its `still`.

So a stage is picked, rejected, given direction and put on a canvas with nothing new. A storyboard's file is
`{ length, shots: [{ picture, at, length, words, about }] }`, times in seconds and pictures beside it. Visuals doesn't make
these: the Film module does (its README), and any other editor's files work as well, put in `films/<film>/renders/`.

### Where a film plays from

`film` gives each format an address, `/films/<film>/<file>`, and the address never changes (`vite.ts`, `node/films.ts`):

| Where | What answers |
| --- | --- |
| On the computer making it | The latest cut, from `films/<film>/renders/`, which Git ignores |
| On any other computer | The copy saved to the cloud |
| In the published studio, and on any site that links to it | The copy saved to the cloud, put there by the build |

**Save to cloud** keeps a film the way it keeps a picture: same button, same Exports page, same marks. There's nothing to
draw or choose, so the dialog only lists the files. A storyboard is saved with its pictures inside, so its shots still open.
A film made again says **Changed since** until it's saved again. Removing it from Exports takes it off the published studio
at the next deploy. Until a stage is saved, its page elsewhere says so.

A film over 25 MB isn't saved: that's the largest file the published site's host takes. Download gives a film as itself, and a
storyboard as a picture.

## With Media

Visuals works on its own; with Media on, it also keeps exports in the cloud. It declares this in `module.ts` (`worksWith`, beside Canvas's Add to canvas) and never imports Media: it asks the platform whether Media is on and writes to the folder Media hosts.

| | Visuals alone | With Media |
| --- | --- | --- |
| Download (Export dialog, the command line's `--out`) | Yes | Yes |
| Save to cloud, the Exports page, a card's cloud mark | Hidden | Yes: files go to the prototype's `hosted-media/exports/`, recorded in `exports.json` |
| Cloud states on saved files | None | From `useFileStatus` |
| Films | Play on the computer that made them, and download | Saved like any export, and play everywhere |

Every check of Media is `canSave()` (`exporting.ts` in the app, `node/export.ts` in Node), so the table has one source in code.

## Library

`@module/visuals` exports `FORMATS`, `formatOf`, `aspectOf`, `Frame`, `Stage`, `Video`, `defineVisual` and `useFormat`. While the module is
off, `lib/off.ts` serves the same exports, since nothing in them depends on Studio. There is no `detach.ts` yet, so
removing the module is refused while views import it.
