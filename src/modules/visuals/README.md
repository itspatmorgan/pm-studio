# Visuals

Brand and creative visuals in this studio, built here first and shaped to move upstream into Design Studio. The full
direction is the Visuals brief (Notion TASK-18). This build has the section, projects, visuals and their versions,
families, the index, a project's page, a visual's page of versions, the navigation, and Featured (the front page board).
The media store, export and posters come later.

The interface grows out of Prototypes' rather than standing apart: the index is built like the Prototypes gallery, and a
project opens in the prototype viewer, with Visuals' own file tree policy and a page of its visuals where a prototype
would open its first view.

## The model: project, visual, version

A project holds visuals; each visual has versions. These are the names everywhere: in the interface, in `meta.json`
(`visuals`, not the old `pieces`, which the build refuses), and in code (`VisualProject`, `Visual`, `VisualVersion`).

Every project and visual has a permanent ID, so links survive renames and moves, as a prototype's do. A project's is
its `meta.json` `studioId` (assigned by the platform, as for any section item); a visual's is the `studioId` on its
entry in `visuals` (written by New visual, required by the build, unique); a version's is its view's. Addresses:
`/visuals/<project>` for a project, `/visuals/<project>/artifacts/<visual>` for a visual (its current pick), and
`/visuals/<project>/artifacts/<version>` for one version. Folder names (`ade`, `card`) still name things in
`meta.json` and `featured.ts`, but never an address: only IDs resolve.


A project's sidebar has its own pages above its contents: **Overview**, the contact sheet of every visual at its pick,
and **Context**, `context.md`, the one document every visual draws from (who it's for, the message, the real product
and words, voice, what to avoid). Both are always there and can't be renamed, moved or deleted. Below them, the
**Artifacts** list holds what you make and change: visuals, and any other documents or canvases. New project writes
`context.md` with empty headings, and every prompt the app copies tells the agent to read it first.
- A **project** is the work a set of visuals is for: a case study, a product, a series. It is the folder, the thing the
  index lists, and the place for what its visuals share (a brief, sources, exports). It opens at `/visuals/<project>`.
- A **visual** is one image in the project, drawn at one format, such as a case study's card or one of its scenes. It
  is a folder of its versions, declared in the project's `meta.json` with its name, title and family, in the project's order. Its **name** is a few
  words to remember it by ("Missed threats", up to 24 characters, required); the navigation shows it after its family's
  word ("Scene · Missed threats") and its page and tile use it as the heading. Its **title**, a sentence on what it says,
  shows under the name on its tile, and on hover over its page's heading.
- A **version** is one file in a visual, `v01.tsx` to `vNN.tsx`: a view. At most one per visual is selected, the one a
  board shows. It opens at `/visuals/<project>/<visual>/v03`.

A project of one visual is fine; its address opens the visual.

```
src/visuals/ade/
  meta.json            title, line, systemId, maintainers, visuals: [{ id, name, title, family }] in order
  _iterations.json     each version's status and note, keyed by the view's permanent id
  card/
    v01.tsx            a version: a view drawn at a format
  message-gap/
    v01.tsx
```

```tsx
/** @studio-id txcgzk5n4kcghqpv */
import { Frame, defineVisual } from '@module/visuals';
import { SublimeCard } from '@/systems/website/components/sublime';

export const visual = defineVisual({ format: 'board-card' });

export default function AdeCard() {
  return (
    <Frame format={visual.format} className="texture-bg">
      <SublimeCard />
    </Frame>
  );
}
```

- **Status** in `_iterations.json`: `exploring` (in the running, the default), `selected` (picked; at most one per visual)
  or `rejected`, and a note.
- **Families** (`families.ts`) say what kind of visual it is and which formats it may take: project card, case study
  scene, feature art, identity. Every visual names one.
- **Formats** (`lib/formats.ts`) are one shared library of named canvas sizes. A view never invents a size.
- **Frame** lays its children out on the format's exact pixel canvas and scales it to the space it is given; **Stage**
  is a frame with the composition centred and a margin, for a scene made for a page.

No new file types: every version is a view (`.tsx`), as the brief decides.

## Files

- `build.ts` validates every project (its visuals, each visual's family, each version's format, one selection per visual,
  records that match files) and the Featured list, and puts the index in the manifest as `contributions.visuals`. The published manifest
  carries it, so itspatmorgan.com reads the same list. The list is `featured`, and its clips are under `public/featured/`;
  the site reads both from the Studio's address.
- `app.tsx` adds Visuals to the rail, the `/visuals` route, a project's page and navigation, and the front page board.
- `VisualsIndex.tsx` is the index, an entity index like Prototypes' and Systems': title, a line, search and the shared
  cards/list toggle. It lists projects through the platform's `Collection`, each as a `CollectionCard` whose `cover` is its
  lead visual, live (`Cover` in `shared.tsx`), with its owner and created date; in list view, an `ItemRow` with its count of
  visuals. Each project has the platform's `ItemMenu` (open in editor, reveal, copy link or path; for maintainers, rename,
  archive or restore, and delete), and archived projects show under the platform's Archived heading. Search (`?q=`)
  matches projects (their line too) and their visuals. **New project** (`NewProjectDialog.tsx`, dev only, for a contributor)
  asks for a name, a line and a system (the one most projects use, by default), and the module's `create` route
  (`server.ts`) writes `meta.json` with every field (you as owner and maintainer, `visuals: []`) and an empty
  `_iterations.json`, then the project opens. A project with no visuals yet is valid; its page says what a visual is and
  copies a prompt for the agent to make the first one.
- **New visual** is the first choice under the "+" beside a project's Visuals heading (the file tree's `newOptions`,
  `creationTarget` and `CreationDialog`, in `nav.tsx` and `NewVisualDialog.tsx`), followed by the files any project
  folder can hold. It asks for a short name, a sentence, a kind (family) and a format that family uses. The module's
  `create-visual` route (maintainers only) adds the visual to the end of `meta.json`'s `visuals`, written into the file as
  it is, and writes `<visual>/v01.tsx`: an empty frame at that format with its permanent identity (`createResourceId`),
  in the running. The visual opens, and the prompt asking an agent to draw v01 is copied. Visual rows carry an image mark
  (`bundleIcon`).
- `VisualPage.tsx` is a project's page. At `/visuals/<project>` it shows All visuals: a contact sheet with every visual in
  an equal cell, fitted at its true shape, at its pick (or its newest version, marked "No pick yet"), in the project's
  order; arrow keys move across it. A project of one visual opens that visual. At a version's address
  (`/visuals/<project>/<visual>/v03`) it shows that visual in three layers: the header names the visual and holds the
  stage's Tune (which opens the ordinary viewer, `?mode=viewer`, with its DialKit dials, when it has any); the stage
  plays the version; the versions panel is the review's control plane, built like an effect chain. A toolbar names
  it and holds a chip per status (In the running, Picked, Rejected) with its count; clicking one shows only those
  versions and clicking it again shows them all, remembered in the browser. Under it the chain runs newest first: a Next slot for the version still to make, holding the newest
  version's direction, then each version as a card, a title bar (fold arrow, status, name) over its thumbnail. The
  card on stage carries its tools in its title bar: Pick, Reject and Compare. Cards sit in a row with an even
  gap; a version's direction is a note button in its title bar, read on hover and edited on click, and with a filter on
  the toolbar's count says how many of the versions show. Any version but the one on stage (or a pinned one) folds to a strip with its name on its
  side: the arrow in its title bar points down to fold and right to unfold, clicking a folded strip unfolds it, and rejected
  ones start folded. Right-clicking a version opens it, compares it with the one on stage, folds it, flags it, edits its direction,
  or copies its link or file path. Editing a direction opens a sheet above the panel, where ⌘↵ saves it and copies a
  prompt for the next version, made from that one. The panel opens at 200px and can be dragged from its top edge between
  160px and 360px, kept under 45% of the window. The edge works like the sidebar's (SectionNav): a thin strip that lights
  the border, arrows to step (Shift for more), Home and End for the limits, and Enter or a double-click back to 200px; and it folds to a 32px line that still does the job: the version on stage in a fixed slot
  with its tools (Pick, Reject, Compare), then a chip per version, newest first, which previews on hover, opens on
  click and has the same right-click menu as its card. Everything in the chain is sized from the thumbnails' height,
  so it scales as one visual. Keys: ← newer, → older (skipping rejected versions), P pick, X reject, U back in the running, C compare, D direction, Esc.
  Flags and directions show at once (applied on the page while they're written) and keyboard actions don't animate.
  Statuses read without color, as glyphs (`StatusGlyph` in `shared.tsx`): in the running ○, picked ● with a
  check, rejected ⊘.
- `server.ts` is the route the panel saves through (`POST /__studio/visuals/record`): it changes one version's status or
  note in the project's `_iterations.json`, for its maintainers only, keeping every other entry as it is on disk, and
  puts the visual's previous selection back in the running when another is selected.
- `nav.tsx` is the project's navigation, the file tree policy under the heading "Visuals": All visuals first
  (`Leading`), then the visuals in the project's order, one row each named by the visual's title, the same name its tile
  shows on All visuals (`bundleLabel`; the folder bundles its versions, and its row opens the lead one and stays lit on any of them), then the
  project's own files, then `exports/`. Visual folders and `exports/` can't be renamed or moved from the tree. The
  visual page's film strip lists the versions.
- **Performance.** Every live preview is mounted only near the screen and held still (the view module's still embeds)
  unless it is the one being looked at: the stage plays; index tiles play while pointed at; board tiles play while on
  screen and pause behind the peek. A moving visual that declares a still moment (`defineVisual({ still: <seconds> })`)
  plays to that moment before its first hold, so a held preview shows the finished frame, not one partway through.
- **Loading.** Until a preview has drawn, `Live` shows a quiet placeholder at the visual's shape, then fades the preview in once it reports ready or an error, the signal Canvas waits on. Every preview goes
  through `Live`, so the index, All visuals, the film strip and the board load the same way.
- `Board.tsx` is Featured on the front page: justified rows
  where each tile grows by its format's aspect ratio, its name in the corner (shown on hover or focus where there's a pointer, always on touch), a soft spotlight on hover, and a
  peek that grows out of its tile once the live view has drawn; `shared.tsx` holds the live preview and origins.
- `featured.ts` is the board: which visuals lead, in order, with each one's tile width and peek (line, title, summary,
  links). Featuring is curation, not a kind of visual: a visual of any family can be featured, and stays one visual.
- `node/record.ts` records a clip for a featured visual that needs one, the seed of the render service.

## Library

`@module/visuals` exports `FORMATS`, `formatOf`, `aspectOf`, `Frame`, `Stage` and `defineVisual`. While the module is
off, `lib/off.ts` serves the same exports, since nothing in them depends on Studio. There is no `detach.ts` yet, so
removing the module is refused while views import it.

## Upstream candidates

These platform changes were made in this studio for Visuals and Featured, and are candidates to send upstream once they hold up:

- **Collections for picture-first sections.** `CollectionCard` takes an optional `cover`, drawn edge to edge in place of
  its icon tile, and the item menu is exported as `ItemMenu`, so a module section's index matches Prototypes' (and a
  deleted section item returns to its own index). Prototypes could adopt covers too. Next: a section could declare its item
  noun (a Visuals "project") so the shared dialogs name it, and declare its creation (fields and route) so the platform
  draws New for any section; today each module draws its own, and section items get plain verbs ("Rename", "Delete").

- **A board surface for views.** `src/platform/modules/view/type.ts` lists `visuals/board` in the view type's `embeds`, so a view can be hosted on the board this module declares.
- **Bare hosting.** `ArtifactHost` takes `chrome: 'frame' | 'bare'`. `bare` draws the artifact without the embed frame, for places where the visual is the whole tile.
- **A front page board slot.** A module app can declare `homeBoard`, which takes over the front page (`src/platform/app/modules.ts`, `src/platform/app/pages/home/Home.tsx`): the greeting and search become one row above the board, and the panel's lists stay in the ⌘K palette.
- **Section items are prototypes when hosted.** `src/platform/app/artifacts/resolveArtifact.ts` decided a hosted artifact's scope with `isSectionKey`, so a view in a module's own section of prototype-shaped folders counted as system content and could not be embedded. It now uses `SYSTEM_CONTENT_KEY`, as the item page and the source editor do.
- **Identity and routes for section items.** The identity audit and assignment cover module sections
  (`resource-identity-audit.js`, `prototype-identification.js`, `pnpm studio identify src/<section>/<item>`), so an
  item's `meta.json` and its files have permanent IDs, assigned by the dev server as they appear. Section items route by
  them only, as prototypes do: `/<section>/<item>` and `/<section>/<item>/artifacts/<artifact>`; a folder's name or a
  file's path names nothing (`router.tsx`, `findPrototype`, `prototypeLink`, `artifactLink`, `artifactLinks.ts`,
  `isModuleSection` in `src/platform/core/roots.ts`).
  `sectionItem.resolve` answers an ID that names no file (a visual, which opens its pick).
- **A module's own item page and tree policy.** A module app can declare `sectionItem: { policy, landing, shows }`
  (`src/platform/app/modules.ts`). `PrototypeNav` uses `policy(base)` for that section's items, and the section item
  route shows `landing` at the item's own address instead of its first item (`src/platform/app/router.tsx`,
  `PrototypeLayout.tsx`). `shows(item)` names files whose address opens the landing too (Visuals: every version), and
  `?mode=viewer` opens such a file in the ordinary viewer instead, as `?mode=source` opens its source. Prototypes could
  use the same slot for a cover page.
- **Module records rebuild the manifest.** `ModuleBuild.records` names files a module's build reads inside items
  (`_iterations.json`); `src/platform/node/build/vite-manifest-watch-plugin.js` rebuilds the manifest when one changes,
  as it does for `meta.json`, so a status set by the app or an agent shows at once (`contributedRecords` in
  `src/platform/node/lib/module-builds.js`, the type in `src/platform/core/modules/index.ts`).
- **The front page with a board.** `Home.tsx` gives the first screen to the greeting and a large search over a faint dot
  field, and the board starts below it under a fade that lifts when you scroll.
- **Tree badges, order and bundled folders.** `FileTreePolicy` takes `arrange(nodes, context)` and `badge(item, context)`,
  which also marks a bundled folder's row for the item it opens;
  `bundleItem` also gets the context, `bundleLabel(node)` names a bundled folder's row for the folder, `heading`
  replaces "Artifacts" over the list, and `Leading` puts rows of the section's own first in the list (All visuals) (`src/platform/app/files/FileTree.tsx`, `FileTreeContext` in `#studio/ui`), the brief's "item badges" and "policy
  ordering" hooks.
- **`withItems` in `#studio/data`.** Exported so a module can build an artifact origin for a view it finds through `allPrototypes`.
