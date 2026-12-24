# Visuals

Brand and creative visuals in this studio, built here first and shaped to move upstream into Design Studio. The full
direction is the Visuals brief (Notion TASK-18). This build has the section, projects, visuals and their versions,
visual types, the index, a project's page, a visual's page of versions, the navigation, and Featured (the front page board).
Export draws picks as web-ready WebP, JPEG or PNG files; finished films are shown as the type Reel ([Films](#films)).

The interface grows out of Prototypes' rather than standing apart: the index is built like the Prototypes gallery, and a
project opens in the prototype viewer, with Visuals' own file tree policy and a page of its visuals where a prototype
would open its first view.

## Moving into prototypes

Visuals is becoming an artifact type of prototypes instead of a section of its own, so a project's visuals live with the rest of its work. Both homes work until the last project has moved: a visual in `src/prototypes/` is a [folder artifact](../../platform/context/modules.md#folder-artifacts) of its prototype, and one in `src/visuals/` is in a section item as before. `places.ts` (app) and `node/projects.ts` (Node) decide which home a project is in, and go when the section does. `artifact.tsx` is what Visuals adds to prototypes: a visual's page, its card, New visual, and the Exports page. The rest of this document describes a visual the same way in either home; what it says about the section, its index and its `maintainers` applies only to `src/visuals/`. In a prototype, its owner and the Admins make and change visuals.

## The model: project, visual, version

A project holds visuals; each visual has versions. These are the names everywhere: in the interface and in code
(`VisualProject`, `Visual`, `VisualVersion`).

It is built on Prototypes' foundations rather than beside them. A project is a section item: a prototype-shaped folder
with its `meta.json`. A **visual is a folder** of versions in it, named by its folder's name like any folder in a
prototype ("missed-threats" shows as "Missed Threats"), so it's renamed, moved, deleted and dragged into the project's
order (`meta.json` `order`) in the tree, with its links repaired. A folder that holds no versions groups visuals. A
**version** is a view, and **each version declares its own facts** in its `defineVisual`, as a view declares
`/** @lofi */`: its format, its visual type if it has one, its status and the direction for the next version. There is no list of visuals
and no separate record to keep in step with the files.

Every project and version has a permanent ID, so links survive renames and moves, as a prototype's do. A project's is
its `meta.json` `studioId`, and a version's is its view's, both assigned by the platform. Addresses: `/visuals/<project>`
for a project and `/visuals/<project>/artifacts/<version>` for a version. A link to a visual is a link to its current
pick (its lead version), as its row in the navigation opens. The featured list names a visual the same way, by one of its
versions' IDs, so renaming or moving a featured visual's folder keeps it featured. A folder's name is never an address:
only IDs resolve.

A project's sidebar has its own page above its contents: **Overview**, the contact sheet of every visual at its pick,
with the project's line and a note only when visuals still need a pick. It's always there and can't be renamed, moved
or deleted. Below it, the **Artifacts** list holds what you make and change: visuals, folders that group them, and any
documents or canvases you add (a brief or notes, when a project needs one). Every prompt the app copies asks the agent
to read the project's documents first, if it has any.

```
src/prototypes/patrick/ade/
  meta.json            title, line, systemId, maintainers, order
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

The [use-visuals skill](./skills/use-visuals/SKILL.md) says what a case study's project and a product page's hold. `node/story.ts` writes `story.md` from
`storyboard.excalidraw` whenever the dev server sees the canvas of a project that has a story saved (`vite.ts`), and leaves alone a `story.md` someone wrote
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
  for the projects that use it with a skill of its own of the same name, as any system skill applies to its own
  projects; the formats stay the module's. Visuals finds those in the manifest's system content (`overridesOf` and
  `instructionsFor` in `shared.tsx`), so it needs nothing from the platform for it. **Visual types** (`/visuals/types`,
  `VisualTypesPage.tsx`) shows each one under its group, most used first, with only what
  someone needs to choose one and ask for it: a picked visual (never from an archived project), a sentence, its sizes and
  Copy prompt. View skill opens the skill itself in place, with Edit skill and any system's own version of it. Each
  type has an anchor (`#<id>`): the index's line links the page, and New visual and a visual's header link their type. The
  set is the types this studio really makes, each named for what it is rather than how it's made: a format no visual uses isn't
  listed on a type until one needs it, and a group with no types isn't shown. A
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

- `build.ts` reads every project's folders in its order (a folder with versions is a visual; one without groups visuals)
  and validates each version's declaration (its format, a known visual type or none, the same as its visual's other versions, its status), one
  pick per visual, nothing but versions inside a visual's folder (any other file there would be hidden in the
  navigation), and the Featured list, and puts the index in the manifest as `contributions.visuals`. The published manifest
  carries it, so a website reads the same list. The list is `featured`. An entry's clip (a loop and its poster, for a
  website that can't draw the view live) lives in its visual's project, named in `featured.json` by its path there
  (`hosted-media/featured/<name>.mp4`), so the project's maintainers keep it and a rename carries it along. The manifest
  publishes each at its address, `/visuals/<project>/<path>`: the dev server serves `src/` there already, and `vite.ts`
  copies exactly the published clips to the same place in the build. The site reads both from the Studio's address.
- `vite.ts` copies the published Featured clips into the build (above), and nothing else from a project.
- `app.tsx` adds Visuals to the rail, the `/visuals` route, a project's page and navigation, and the front page board.
- `VisualsIndex.tsx` is the index, an entity index like Prototypes' and Systems': title, a line, search and the shared
  cards/list toggle. It lists projects through the platform's `Collection`, each as a `CollectionCard` whose `cover` is its
  lead visual, whole, on the same mat whatever its shape (`Cover` in `shared.tsx`), with its owner and created date; in list view, an `ItemRow` with its count of
  visuals. Each project has the platform's `ItemMenu` (open in editor, reveal, copy link or path; for maintainers, rename,
  archive or restore, and delete), and archived projects show under the platform's Archived heading. Search (`?q=`)
  matches projects (their line too) and their visuals. **New project** (`NewProjectDialog.tsx`, dev only, for a contributor)
  asks for a name, a line and a system (the one most projects use, by default), and the module's `create` route
  (`server.ts`) writes `meta.json` with every field (you as owner and maintainer), then the project opens. A project with no visuals yet is valid; its page says what a visual is and
  copies a prompt for the agent to make the first one.
- **New visual** is under the "+" beside a project's Artifacts heading (`NewVisualDialog.tsx`, offered by `artifact.tsx` in a
  prototype and `nav.tsx` in the section). It asks for a
  short name, a visual type (None to start with) and a format, one the type uses or any. The module's `create-visual` route (only for someone who may change the project)
  writes `<visual>/v01.tsx` in a folder named from the name: an empty frame at that format, with its type if it has one and its
  permanent identity (`createResourceId`), in the running. The visual opens, and the prompt asking an agent to draw v01 is copied. Visual rows carry an image mark
  (`bundleRow`).
- `ProjectOverview.tsx` is a project's Overview (`/visuals/<project>`): the project's title and byline (`Byline`,
  shared with the index), then its visuals as cards, nothing else, so the page doesn't presume a way of working. Cards
  are the platform's `ItemGrid` of `CollectionCard`s, each with its lead version as its cover, its visual type and size, and
  which version it shows and how many there are ("Picked v03 · 8 versions"), with a cloud at the end once that version is saved (words only once it has changed since). Visuals in a folder are grouped under the folder's
  name, in the project's order. A card's "…" reaches the visual (reveal its folder in Finder, copy a link to its pick); renaming, moving and deleting are its folder's, in the navigation.
- Cards show a picture of their visual's lead version, at its first format, rather than drawing it live: `build.ts` asks
  for one per visual (`covers`), keyed by the version's drawing (`drawingHash`, so a pick or a direction changes nothing),
  and what the version imports, and `Cover` shows it with the platform's `useCoverPicture`. A
  card without one draws its visual live until it's taken (the Prototypes README, Covers). The board on the front page
  stays live: its visuals are features, so they move.
- `VisualPage.tsx` is a project's page: Overview at the project's address, and at a version's address (`/visuals/<project>/artifacts/<version>`) it shows that visual in three layers: the header names the visual and holds the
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
  project's canvases and New canvas, which makes "Review" at the project's top level; each version lands to the right of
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
  routes): `create` (any contributor), `create-visual` and `record` (the project's maintainers, naming the project by
  its permanent ID), and `featured` (Admins). Each writes through `content`, so the platform checks who may change what.
  `record` is the route the panel saves through: it changes one version's status or direction in that version's own
  `defineVisual`, leaving the rest of the file as written, and puts the visual's previous pick back in the running when
  another is picked. `server.test.ts` runs them as the dev server does (`callRoute` from `#studio/server`). An edit to a view rebuilds
  the manifest, as the lofi marker does, so the change shows at once.
- `nav.tsx` is the project's navigation: Overview above (`Above`), then the prototype file tree with Visuals' policy.
  A visual's folder bundles its versions into one row named by its visual type's word, if it has one, and its folder's name ("Scene · Missed
  Threats") with an image mark (`bundleRow`); the row opens the lead version and stays lit on any of
  them. Rows are renamed, moved and dragged like a prototype's, and `hosted-media/` stays last and fixed. The visual
  page's versions panel lists the versions. In a running studio, **Exports** sits under Overview with its count: the
  project's saved exports (`SavedExports.tsx`, at the project's address with `?show=exports`).
- **Performance.** Every live preview is mounted only near the screen and held still (the view module's still embeds)
  unless it is the one being looked at: the stage plays; index tiles play while pointed at; board tiles play while on
  screen and pause behind the peek. On a touch screen a board tile shows its cover picture instead and only its peek goes live:
  each live preview is a whole page of its own, and a phone's browser closes the tab when it runs out of memory for them. A tile with
  no picture yet is live only while it's on screen (`useHover` in `shared.tsx`). A moving visual that declares a still moment (`defineVisual({ still: <seconds> })`)
  plays to that moment before its first hold, so a held preview shows the finished frame, not one partway through.
- **Loading.** Until a preview has drawn, `Live` shows a quiet placeholder at the visual's shape, then fades the preview in once it reports ready or an error (the signal Canvas waits on) and the page is idle, since a same-origin preview finishing its first drawing would hold the fade up. Every preview goes
  through `Live`, so the index, Overview, the versions panel and the board load the same way.
- `Board.tsx` is Featured on the front page: justified rows, split where they come out most even by the tiles' shapes
  (no tile widths are set by hand), where each tile grows by its format's aspect ratio, its name in the corner (shown on hover or focus where there's a pointer, always on touch), a soft spotlight once the pointer rests on a tile (the rest step back to 86%), and a
  peek: a card over Home, which stays in view around it, dimmed a little with no blur, so opening one never reads as
  leaving the page. The card hugs the visual and its words (beside it on a wide screen, under it on a narrow one). The
  tile's picture grows out of its tile on the click's own frame and the live view takes over once everything in the
  peek is at rest, since a live view boots on the page's own thread and can hold up a frame or two; a visual with no picture yet waits for its live view to draw (at most
  0.8s) while the room dims. The tile's slot stays empty while its peek is open, the corners keep the tile's radius as
  it grows and shrinks, and the board's tiles hold still only once the peek has landed. Closing turns around from
  wherever the visual is: the card and words go first and the visual travels back alone as the room brightens on its
  curve. Stepping between peeks eases the card to the next size and cross-fades the words; the visual stepped away from
  keeps its live view and travels with the card as it fades over the next picture, whose live view follows at rest. `shared.tsx` holds the live preview and origins.
- **What can be featured**: a visual, or a prototype's own file, so the board shows the best of the studio wherever it
  lives. A file's entry gives `file` (its permanent address) and `size` (the width and height it's laid out at, which is
  its tile's shape) in place of `visual`. It's drawn live like a visual, over its cover until it has drawn, and can be
  used in its peek. A view is the usual one; a `.screen` shows any page of the studio, which is how a system is featured.
  A file is added in `featured.json`; moving it, removing it and editing its words work in the app as a visual's do. The
  build refuses an entry whose prototype or project is archived, since the published site leaves those out.
- **Featuring** is curation, not a visual type, and an action rather than code. An Admin features a picked visual with
  **Add to Featured** on its card's menu in Overview, and arranges the board from it: each tile's right-click menu
  moves it earlier or later or removes it (`feature.ts`, through the module's `featured` route in `server.ts`, for
  Admins). The list is content, `src/visuals/featured.json`, which the module declares it owns (`section.owns`), so only
  Admins change it, in the app and in CI, in board order: each entry names its
  visual by one of its versions' IDs (the board draws the visual's current pick, so a rename or move keeps it featured),
  and everything else is optional. Without words of its own, the peek shows the project's line and title and links to
  the project; add `line`, `title`, `summary`, `links` or a `clip` to the entry to say more. A link to a prototype's
  view may end in `?immersive`, so the piece opens filling the window, from the board and from a website's feed alike:
  use it for an experience meant to be met on its own (Rua dos Azulejos), not for a tool or a component page, whose
  studio around it is part of what's shown. The build fills in the
  defaults and publishes every entry in one shape (`FeaturedItem` in `featured.ts`), which the board and a website
  read. Removing a visual drops its entry, words included. An Admin edits the words in the peek itself: **Edit** turns
  them into a form (`PeekEditor.tsx`) for the line, title, summary and up to four links, checked as you type and saved
  with the route's `edit` (⌘↵ saves, Escape leaves editing). A field left as its project's default, or cleared, is saved
  as no words, so it keeps following the project.
- `node/record.ts` records a clip for a featured visual that needs one, the seed of the render service. How each clip
  is played (its page, what it's cropped to, what the pointer does) is the studio's content, not the module's:
  `src/visuals/featured-scenes.js`, owned like `featured.json` (`section.owns`), exports `scenes`, one per clip by its
  name, typed by `Scenes` in `record.ts` and handed a few helpers (`SceneKit`) so it imports nothing from the module.
  A studio without the file records nothing and says which clips have no scene.
- **Export** (`node/export.ts`) draws visuals at their format's exact size and encodes them for the web. `exportPlan.ts`
  decides the files without a browser: each chosen version at each of its formats, in each theme and at each scale
  chosen, named by visual, version, format when there are several, size, then theme and scale when they aren't the
  default (`scenes-team-control-v03-1120x720-dark@2x.webp`), so a file always says which version it shows. A project or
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
  - **Save to cloud** writes them into the project's `hosted-media/exports/`, which Media keeps in the cloud for
    everyone with access to the repository, and records each in the project's `exports.json` (`saved.ts`, read by the
    build through `files.data`): its version, format, type, scale, theme, size in bytes, when, who, and a fingerprint of
    the version's drawing (`node/drawing.ts`: its source without `status` and `direction`, so picking a version doesn't
    count as a change). A file whose version has been redrawn since is marked **Changed since**, on the Exports page, on
    its card and on its version's card. Saving the same file again replaces it. The `save` route, for the project's
    maintainers, while Media is on (the route's `isEnabled('media')`; Visuals never imports Media); with Media off it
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
  `--out` is a download to a folder, `--save` saves to the project (with no dev server running, `pnpm media push`
  uploads them after). Every export draws from this computer: the routes take the studio's own address and refuse any
  other. Export and `record.ts` launch the same browser (`node/browser.ts`): `CHROME_PATH` names one of your own;
  otherwise Playwright's (`pnpm exec playwright install chromium` once, or wherever `PLAYWRIGHT_BROWSERS_PATH` says). Films are the Film module's ([Films](#films)).

## The design system, and where Visuals leaves it

Visuals uses Studio's interface system everywhere except one place.

The index, Overview, the New dialogs, the peek editor, the navigation and the stage all use Studio's components and tokens: `Button`, `Toggle`, `Kbd`, `Tooltip`, `Dialog` and the shared item pieces. The Featured peek is a `Dialog` (an unstyled `DialogPopup`, so it keeps its own dim, card and grow-from-tile motion), so the page behind it is inert and focus stays inside and returns to its tile.

**The versions panel is the deliberate exception** (`Versions` and the direction sheet it opens, in `VisualPage.tsx`). Reviewing versions is a workflow of its own, dense and keyboard-driven, so the panel keeps its own look, with sizes of its own:

- quiet 20px icon buttons in each version's title bar, and 24px filter chips (Studio's `sm` Toggle, made smaller);
- 11px labels;
- hand-drawn dividers;
- the direction sheet as its own popover, since Studio has none;
- its own picked mark, and context menus without icons.

The Featured board's depth and motion are its own, since Studio's theme has no tokens for them: its lifted and floating shadows, corner radius and backdrop blurs are explicit classes, and its curve and durations (quick 150ms, moderate 250ms, slow 450ms, slower 700ms) are constants beside the script animations in `Board.tsx`, matching the duration classes on its tiles.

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
| Save to cloud, the Exports page, a card's cloud mark | Hidden | Yes: files go to the project's `hosted-media/exports/`, recorded in `exports.json` |
| Cloud states on saved files | None | From `useFileStatus` |
| Films | Play on the computer that made them, and download | Saved like any export, and play everywhere |
| Featured clips | In the visual's project, in a plain folder, kept in Git like any asset | In the project's `hosted-media/featured/`, kept in the cloud and pulled before the build checks they exist |

Every check of Media is `canSave()` (`exporting.ts` in the app, `node/export.ts` in Node), so the table has one source in code.

## Library

`@module/visuals` exports `FORMATS`, `formatOf`, `aspectOf`, `Frame`, `Stage`, `Video`, `defineVisual` and `useFormat`. While the module is
off, `lib/off.ts` serves the same exports, since nothing in them depends on Studio. There is no `detach.ts` yet, so
removing the module is refused while views import it.

## Upstream candidates

These platform changes were made in this studio for Visuals and Featured, and are candidates to send upstream once they hold up. `UPSTREAM.md` at the root groups them with the rest, by package:

- **Collections for picture-first sections.** `CollectionCard` takes an optional `cover`, drawn edge to edge in place of
  its icon tile, and the item menu is exported as `ItemMenu`, so a module section's index matches Prototypes' (and a
  deleted section item returns to its own index). Prototypes could adopt covers too. Next: a section could declare its item
  noun (a Visuals "project") so the shared dialogs name it, and declare its creation (fields and route) so the platform
  draws New for any section; today each module draws its own, and section items get plain verbs ("Rename", "Delete").
  `ItemGrid` is exported, for a page that shows only cards.

- **A view's page address from Node.** `previewUrl` and the preview `Config` live in `src/platform/modules/view/preview/address.ts`, free of browser types, and `#studio/server` exports them, so Export draws a view on the same page the app embeds.
- **An embed's address search.** `ArtifactHost` takes `search`, which `ViewEmbed` adds to the preview page's `href`
  (`EmbedProps.search`), so a host opens a view with settings in its own address, as a shared link can. Visuals draws a
  version at each of its formats with `?format=`. Prototypes could use it for a view's states.
- **A board surface for views.** This module's host, `visuals/board`, names the types it shows (`hosts` in `module.ts`, `fileTypes`), so the view type doesn't have to know it.
- **Bare hosting.** `ArtifactHost` takes `chrome: 'frame' | 'bare'`. `bare` draws the artifact without the embed frame, for places where the visual is the whole tile.
- **A front page board slot.** A module app can declare `homeBoard`, which takes over the front page (`src/platform/app/modules.ts`, `src/platform/app/pages/home/Home.tsx`): the greeting and search become one row above the board, and the panel's lists stay in the ⌘K palette.
- **Section items are prototypes when hosted.** `src/platform/app/artifacts/resolveArtifact.ts` decided a hosted artifact's scope with `isSectionKey`, so a view in a module's own section of prototype-shaped folders counted as system content and could not be embedded. It now uses `SYSTEM_CONTENT_KEY`, as the item page and the source editor do.
- **Identity and routes for section items.** The identity audit and assignment cover module sections
  (`resource-identity-audit.js`, `prototype-identification.js`, `pnpm studio identify src/<section>/<item>`), so an
  item's `meta.json` and its files have permanent IDs, assigned by the dev server as they appear. Section items route by
  them only, as prototypes do: `/<section>/<item>` and `/<section>/<item>/artifacts/<artifact>`; a folder's name or a
  file's path names nothing (`router.tsx`, `findPrototype`, `prototypeLink`, `artifactLink`, `artifactLinks.ts`,
  `isModuleSection` in `src/platform/core/roots.ts`).
- **Adding to a canvas from outside it.** A file type's `open.tsx` can declare `place`, putting another artifact of the
  same item into one of its files, and `placeArtifact` in `#studio/data` (with `isEnabled`) calls it, so a module never
  imports an optional one. The canvas places it with its own `create` tool (`src/platform/modules/canvas/addToCanvas.ts`),
  to the right of the last artifact there; an open canvas takes the change in. Prototypes could offer the same Add to
  canvas on any view's menu.
- **Choosing the item actions that fit.** A section's item type lists the platform actions its menus offer
  (`section.items.actions` in `module.ts`; `offersAction` in `src/platform/app/data/modules.ts`, read by the item menu,
  its navigation header and the file tree). Visuals lists Reveal in Finder, Copy link, Rename, Archive and Delete, so the
  files are always a click away, and leaves out what's for working on code. A bundled folder's row copies the link of the item it opens.
- **Describing a section's files.** A module's build returns `describes` beside its data (`ModuleBuild.manifest`): by
  file ID, a name and, for a file drawn at one size, that size, gathered as `manifest.artifactDescriptions` and read
  with `describedArtifact`. Artifact resolution and the canvas command line both read them, so an
  embed's title bar and a canvas say "Bot Signals · v01" rather than "V01", and a canvas lays a version out at its
  format's width and shows all of its height (a screen with a height, `screenBox` in the canvas tools). Visuals answers
  for every version. A bundled folder's row offers no New items, since anything made inside it would be hidden.
- **A module's own item page and tree policy.** A module app can declare `itemType: { tree, landing, shows }`
  (`src/platform/app/modules.ts`). `PrototypeNav` uses `policy(base)` for that section's items, and the section item
  route shows `landing` at the item's own address instead of its first item (`src/platform/app/router.tsx`,
  `PrototypeLayout.tsx`). `shows(item)` names files whose address opens the landing too (Visuals: every version), and
  `?mode=viewer` opens such a file in the ordinary viewer instead, as `?mode=source` opens its source. Prototypes could
  use the same slot for a cover page.
- **Order for a module's build.** `byOrder` and `parseOrder` (`src/platform/core/order.ts`) are exported from
  `#studio/files`, so a module's build reads an item's folders in the order its navigation shows them.
- **The front page with a board.** `Home.tsx` gives the first screen to the greeting and a large search over a faint dot
  field, and the board starts below it under a fade that lifts when you scroll.
- **Tree order and bundled folders.** `FileTreePolicy` takes `last` (folders kept last and fixed, filled from the item type's `files.last`, such as exports/);
  `bundleItem` also gets the context, `bundleRow(node, context)` gives a bundled folder's row its own name and icon, as the section's own kind of thing,
  `heading` (from the item type's `files.heading`) names the list, and `Above` puts its own fixed pages above it (Overview)
  (`src/platform/app/files/FileTree.tsx`, `FileTreeContext` in `#studio/ui`), the brief's "policy ordering" hooks.
- **`withItems` in `#studio/data`.** Exported so a module can build an artifact origin for a view it finds through `allPrototypes`.
