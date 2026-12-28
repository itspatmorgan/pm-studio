# Changes to the platform

This studio is the lab for [Design Studio](https://github.com/itspatmorgan/design-studio). These are the changes it carries on purpose to upstream-owned paths, grouped into packages in the order to propose them, easiest first. Each package is one upstream pull request unless it says otherwise, and lists what it needs, where it lives and what to settle first. What a change does and why is in the documents each package names; this file only says how to lift it out.

- **When merging a release**, go through the packages that touch the conflicting files. A package that arrived upstream comes off this list.
- **When a platform file changes here**, add it to its package, or add a package.
- **When proposing one**, take its files from this list, leave out hunks that belong to other packages (shared files are listed in each), and add the changelog entry and Manual changes upstream asks for.

The platform names no team module. Where it needs to know something a module decides, the module declares it (`src/platform/context/modules.md`), so a package can go upstream without the module that prompted it.

## 1. Fixes

Small and independent: one pull request each.

- **Large assets in a live preview.** A view importing a file over 2 MB said "Preview inputs could not be verified" for good, and styles compiled twice at once lost their evidence. `vite-artifact-revisions-plugin.js` and its test in `src/platform/node/build/`, `src/platform/context/maintainers/source.md`. Design Studio 0.7.0 fixed two other causes of the same notice (lazy imports and moved views) in the same plugin, so this is only the size limit and the double compile.
- **Tall views with no system scroll.** `min-h-[0px]` in `src/platform/modules/view/preview/PreviewSurface.tsx`, since `min-h-0` reads the view's own theme, which a prototype with no system doesn't have.
- **Embeds load as they come near.** `src/platform/modules/view/ViewEmbed.tsx`, `src/platform/modules/view/README.md`: a long document no longer starts every view at once.
- **The canvas takes the keyboard on a drop**, so Delete no longer reaches the row it was dragged from: `src/platform/modules/canvas/Canvas.tsx`.
- **A canvas opens fitted when an arrow runs left or up**, which was measured as if it ran right and down, so the canvas opened off to one side: `src/platform/modules/canvas/camera.ts`.
- **The tree's filter field, balanced.** `src/platform/app/files/FileTree.tsx`.
- **Page not found reads as a page.** A heading in the middle of the window, and a link that says it goes Home, which it does: `src/platform/app/shell/NotFound.tsx`, with the same words for archived work in `src/platform/app/artifacts/ArtifactCard.tsx`.
- **Tests keep their own Vite cache.** `pnpm test` replaced a running dev server's dependencies. `fixtures/vite-server.js` in `src/platform/node/lib/`, used by `src/platform/app/artifacts/resolveArtifact.test.js`, `src/platform/app/files/fileTreePolicy.test.ts`, `src/platform/app/data/mutations.test.js`, `src/platform/modules/onboarding/progress.test.ts`.
- **Tests own their content.** A team's own items decided the release suite. In `src/platform/node/lib/`: `fixtures/section-content.js`, `fixtures/artifacts.js`, and the `artifact-foundation`, `boundaries`, `module-removal` and `onboarding` integration tests; `reference-links.test.js` follows `MODULE_DIRS`, so an enabled team module passes. `releaseKeptFiles` belongs with package 9.
- **A system shows itself first.** A system's own overview content (`intro` in `intro.tsx`) comes ahead of the counts, where it came after them: `pages/SystemOverview.tsx` and `context/interface.md` in `src/platform/modules/systems/`.
- **A theme names its own color groups.** A `@group` comment in `theme.css` makes a section of the Colors page, with a line on what it's for, so a system with its own color roles isn't sorted by guesswork. `themeTokens.ts` and its test, and `pages/foundations.tsx`, in `src/platform/modules/systems/`; documented in its README (Theme).

## 2. CSS fitting

A system's `theme.css` can import a package's plain production CSS, scoped at build time (`cssFitting: 'fit'`). Documented in `src/platform/modules/systems/README.md`.

- `src/platform/node/lib/css-fit.js` and its test, `src/platform/node/build/vite-css-plugin.js`, `src/platform/modules/systems/spec.ts` and its test, `src/platform/node/templates/system/system.ts`, `src/platform/systems/studio/system.ts`, and the token reads in `build-manifest.js` and `check-modules.js`.
- `cssFitting` is a new required field: `src/platform/skills/configure-studio/SKILL.md` has the upgrade step.

### A system's own packages

Needs CSS fitting. A package a system keeps in its own folder is linked rather than copied, so edits show live, and is recognized by its `package.json` instead of by being in `node_modules`. Documented in `src/platform/modules/systems/context/libraries.md`.

- `ownPackageOf` in `src/platform/node/lib/system-dependencies.js`, used by `scope.js` (and `boundaries.test.js`), `css-fit.js`, `vite-css-plugin.js` and `vite-import-guard-plugin.js`; `fixtures/workspace-dependencies.js`, so a test's copy of the studio links its own.
- To settle first: the `overrides` in `pnpm-workspace.yaml` are written by hand and name this studio's packages. Upstream, the Studio CLI should write them, or a check should ask for a missing one.

## 3. Pictures on a canvas

A canvas shows a picture file from its own prototype by its path, so no bytes are stored in the canvas. Documented in `src/platform/modules/canvas/README.md`.

- In `src/platform/modules/canvas/`: `pictures.ts` and its test, `usePictures.ts`, `vite.ts`, `loader.ts`, the `image` type in `tools.ts`, the guards in `slim.ts`, `type.ts` and `references.ts`, `format.ts`, and `skills/use-canvas/SKILL.md`.
- Adding images in the app, with Excalidraw's own paste, drop and image button: `addPictures.ts`, `Canvas.tsx`, `menu.tsx`, `helpDialog.ts`, `useCanvasFile.ts`; `saveImage` in `src/platform/app/data/files.ts`; and `POST /__studio/image` (`src/platform/node/build/files/images.js` and its test, `http.js`, `vite-files-plugin.js`). It saves to `images/`. The route also asks `ModuleBuild.keeps` (`takesFiles`), which comes with package 9: without it, propose the route with `images/` alone. Manual: `prototypes.md`.
- Loaded through the canvas's own `vite.ts`, which Design Studio supports since 0.7.0.

## 4. Views opened with settings

A view opens from settings in its address, in the app, embedded, or drawn from Node. Documented in the Prototypes and Views READMEs.

- `useSearchParams` in `src/platform/modules/prototypes/lib/index.ts`.
- `EmbedProps.search` and `EmbedProps.interactive` in `src/platform/app/data/fileTypeModule.ts`, passed by `src/platform/app/artifacts/ArtifactHost.tsx` to `ViewEmbed.tsx` and `preview/PreviewHost.tsx`; the preview configuration's required `inert` in `preview/protocol.ts` (and its test) and `preview/main.tsx`.
- `preview/address.ts`, free of browser types, with `previewUrl` on `#studio/server`.

## 5. Chrome surfaces

One system for navigation, menus and floating controls. Documented in `src/platform/systems/studio/context/surfaces.md`, linked from the Studio system's `AGENTS.md`. Visible, so it needs before and after shots.

- `surface-*` utilities in `src/platform/app/styles.css`, `src/platform/systems/studio/styles/theme.css`, and in `src/platform/systems/studio/components/`: `context-menu`, `dropdown-menu`, `select`, `dialog`.
- `src/platform/app/shell/NavigationProgress.tsx`, and in `src/platform/modules/canvas/`: `canvas.css`, `menu.tsx`, `Canvas.tsx`.

## 6. Frames, and Home on the rail

How much of the studio is around a page: the rail, or the page alone with a floating bar. Documented in `src/platform/modules/prototypes/README.md` (Frames), `src/platform/context/publishing.md` and the Manual's `prototypes.md` and `share.md`. Visible, and needs package 5.

- In `src/platform/app/shell/`: `frame.tsx` (decides), `places.ts` (where you are), `pageSearch.ts`, `App.tsx`, `appPrefs.ts`, `MainNav.tsx` (the rail and the phone's top bar), `ImmersiveBar.tsx`, `navControls.tsx` (what both are made of), `nav/SectionNav.tsx`.
- The `frame` setting: `src/platform/core/config.ts` and its tests, `studio.config.schema.json`, `studio-settings.js` and its test, `src/platform/app/pages/settings/Settings.tsx`, and `fixtures/identities.js`.
- Pages that fill the window: `PreviewHost.tsx`, `Canvas.tsx`, `canvas.css`, `src/platform/modules/systems/pages/SystemsPage.tsx`, `src/platform/modules/prototypes/viewer/PrototypeLayout.tsx`.
- Pages that scroll by themselves are a `PageScroll` (`src/platform/app/shell/PageScroll.tsx` and its test, exported from `#studio/ui`), so none is cut off under a band below the floating bar: `PrototypeOverview.tsx`, `ManualLayout.tsx`, `MarkdownPage.tsx`, `KnowledgePage.tsx`, `DocToc.tsx`. Proposed in Design Studio pull request 155, for 0.8.
- Floating and docked for everyone: visitors can switch frames too (**Float navigation** on the rail, **Dock navigation** on the bar), on every page, remembered in local storage, and the floating panel starts closed (`appPrefs.ts`, `frame.tsx`, `MainNav.tsx`, `ImmersiveBar.tsx`, `Settings.tsx`).
- Search lists the same places as the navigation (`useWhere`), with its groups in the modules' `order` and the shell drawing every divider. Entries are `PaletteItem`s (`src/platform/app/shell/PaletteItem.tsx`, exported from `#studio/ui`), found by their label and keywords, never their IDs, and the entry for the page you're on is current in every group. Replaces the `places` and `paletteOrder` points (`src/platform/app/modules.ts`, `src/platform/context/modules.md`); touches `CommandPaletteDialog.tsx`, `command.tsx` (two dividers draw as one), and the palettes in the Prototypes (no owner, no archived), Systems (no "system" after each name), Documentation and Contributors apps. Can go before the rest of this package with only `places.ts`.
- To settle: Home on the rail and the phone's menu of places can go first, on their own. `alone` (the page and nothing else, for another site to frame) is asked for only by an address (package 7).

## 7. Scenes

An address can open a declared state of the studio (`?studio-scene=`), a color mode for one load (`?studio-theme=`) or a frame (`?studio-frame=`), so a page of the studio can be shown live elsewhere. Documented in `src/modules/screens/README.md`. Lab only until Screens is proposed.

- `src/platform/app/shell/scenes.ts`, read by `appPrefs.ts`, `frame.tsx`, `CommandPalette.tsx`, `NewPrototypeDialog.tsx`, `PrototypeHeader.tsx` and `src/platform/node/build/vite-preview-theme-plugin.js`; a canvas opened alone, at one part of it (`Canvas.tsx`, `src/platform/modules/canvas/camera.ts`); `installStillness` on `#studio/runtime` (`src/platform/api/runtime.ts`).

## 8. Module contracts

What lets a module have its own section, items, pages and server routes on the same footing as Prototypes. Documented in `src/platform/context/modules.md`, `src/platform/context/file-types.md` and `src/platform/context/maintainers/resource-identity.md`. One proposal, best sent as these pull requests in order. Upgrade steps are in `src/platform/skills/configure-studio/SKILL.md`.

1. **Extension points read one way.** `src/platform/app/extensions.ts`, `src/platform/app/modules.ts`, `src/platform/app/docs/DocumentationHeader.tsx`, `src/platform/app/pages/home/Home.tsx`, `src/platform/app/shell/CommandPaletteDialog.tsx`.
2. **Item types.** `section.items` declares what an item is called, who may change it, its grouping, its menu's actions and its files. `src/platform/core/modules/index.ts` with `item-types.test.ts` and `modules.test.ts`, `src/platform/api/module.ts`, `src/platform/core/modules/globs.ts` and its test, `src/platform/core/permissions.ts` and its test, `src/platform/app/data/modules.ts`, `src/platform/modules/prototypes/module.ts`, `src/platform/node/lib/modules.js`, `studio-runtime.js`, `check-scope.js`, `section-authority.integration.test.js`, `source-permissions.test.js`; in `src/platform/modules/prototypes/`: `viewer/usePrototypeActions.tsx`, `viewer/PrototypeNav.tsx`, `viewer/PrototypeHeader.tsx`, `viewer/DeletePrototypeDialog.tsx`, `viewer/RenamePrototypeDialog.tsx`; `FileTree.tsx`, `src/platform/app/shell/FileActionItems.tsx`.
3. **Permanent addresses for every section's items.** `itemAddress` and `parseItemAddress` in `src/platform/core/resourceIdentity.ts` and `itemSection` in `src/platform/core/roots.ts` are the one place an address is written or read, used by `src/platform/app/artifacts/artifactLinks.ts`, `src/platform/app/data/manifest.ts`, `src/platform/app/router.tsx`, `build-manifest.js`, `src/platform/modules/canvas/cli.ts` and `agent.ts`. Identity: `resource-identity-audit.js`, `prototype-identification.js`, `studio-identity.js`, `resourceReferences.test.ts`. Renaming a section item (`src/platform/app/data/files.ts`) is a fix that comes with it.
4. **Routes.** `defineRoutes` in `src/platform/core/modules/routes.ts`, run by `src/platform/node/lib/module-routes.ts` (and its test) and `src/platform/node/build/vite-files-plugin.js`, on the new `#studio/server` (`src/platform/api/server.ts`, `src/platform/core/modules/boundaries.ts`). Systems, DialKit and Onboarding's `server.ts` moved onto it.
5. **Modules that work with others.** `worksWith`, checked by `src/platform/node/lib/module-works-with.js` (and its test) from `src/platform/node/check/check-modules.js`.
6. **An item's files shown elsewhere.** A build describes its files (`describes`), which `ArtifactEmbed.tsx`, `ArtifactHost.tsx`, and the canvas's `tools.ts`, `embeds.tsx`, `CanvasEmbed.tsx` and `cli.ts` read (`src/platform/modules/document/README.md`); `placeArtifact` (`src/platform/app/data/placeArtifact.ts`, the canvas's `addToCanvas.ts` and `open.tsx`) puts one on a canvas.
7. **Folder artifacts, and Overview.** An artifact type that is a folder of files (`ModuleSpec.folderArtifact`, `ModuleBuild.manifest`'s `folders`), pages a module adds to prototypes (`ModuleApp.prototypePages`), and an Overview of every artifact in a prototype, where a prototype opens (`/prototypes/<id>`). Contract and checks: `src/platform/core/modules/index.ts` with `folder-artifacts.test.ts`, `src/platform/node/build/place-folders.test.js`, `src/platform/core/cover.ts` (pictures asked for by an item's permanent ID). Build: `build-manifest.js`, `vite-manifest-watch-plugin.js`, `vite-files-plugin.js`. Routes about a prototype: `src/platform/core/modules/routes.ts`, `src/platform/node/lib/module-routes.ts` and its test. App: `extensions.ts`, `modules.ts`, `router.tsx`, `data/types.ts`, `src/platform/app/files/FileTree.tsx`, `src/platform/app/data/manifest.ts`, `src/platform/api/module.ts` and `ui.ts`; in `src/platform/modules/prototypes/viewer/`: `PrototypeOverview.tsx`, `PrototypePages.tsx`, `PrototypeNav.tsx`, `PrototypeLayout.tsx`, `fileTreePolicy.ts`; `src/platform/modules/systems/content/fileTreePolicy.tsx`. Who may change what is in a prototype, asked by both halves: `src/platform/node/lib/prototype-ownership.js`, `src/platform/node/build/files/policy.js`. Overview can go first, on its own; its pictures need package 10.
8. **Shared pieces on the public API.** `src/platform/app/items/ActionMenu.tsx`, now behind `PrototypeCardMenu.tsx` and `SystemMenu.tsx`, with one solid button on every card (`src/platform/systems/studio/context/surfaces.md`); `CollectionCard.tsx`'s `cover`; `DialogPopup`, `Toggle` and `Kbd`; names from file names in `src/platform/core/names.ts` and its test; `src/platform/api/components.ts`, `data.ts`, `files.ts`, `ui.ts`. Add only what an upstream module uses.

### Featured

The front page as a board of the prototypes a studio leads with. Documented in `src/platform/modules/prototypes/README.md` (Featured) and the Manual's `share.md`. Needs items 4 and 7, and package 10 for a tile's picture. A tile's label is its title.

- In `src/platform/modules/prototypes/`: `featured/` with its test, `node/featured.ts`, `server.ts` with its test, `owns` in `module.ts`, `viewer/usePrototypeActions.tsx`. The live preview a tile and a visual share: `src/platform/app/items/LivePreview.tsx`. The host its tiles draw in (`prototypes/card`): `src/platform/app/artifacts/resolveArtifact.ts`, `src/platform/core/fileTypes.ts`. `build-manifest.js`, `src/platform/app/data/types.ts`, `src/platform/api/ui.ts`.
- Home is one page with or without a board: `Home.tsx`, with the larger search and its results on focus (`CommandPaletteDialog.tsx`, `pageSearch.ts`), and below it every module's `overview` in a `HomeSection` (`src/platform/app/items/HomeSection.tsx`). Prototypes' is the board, or the newest prototypes as cards (`app.tsx`, `gallery/`). Systems no longer has one, since Home links to its page. Breaking for a module: `HomeHint` is gone from `#studio/ui`, and a `HomeSection` is a full-width section rather than a row of a panel.
- Home's grid with Design Studio's mark hidden in it: `src/platform/app/pages/home/MarkGrid.tsx`. It draws Design Studio's mark, not this studio's, so it can go upstream once Design Studio takes its new mark.
- Links in the tagline, which can go alone: `taglineLinks` and `taglineParts` in `src/platform/core/config.ts` and its test, `studio.config.schema.json`, `src/platform/app/data/config.ts` and `Home.tsx`.

## 9. Files kept outside Git

What a module that hosts files needs from the platform. Documented in `src/platform/context/modules.md` (build.ts and Files the platform runs whole) and `src/platform/context/assets.md`.

- `ModuleBuild.prepare` and `keeps` (`src/platform/core/modules/index.ts`, `build-manifest.js`), `uses.ts` (`src/platform/node/lib/module-uses.js`, `studio-settings.js`, `studio-runtime.js`), `useFileStatus` (`app/modules.ts`, `app/extensions.ts`), `moduleEnabled` on `#studio/server`, and `section.owns` in `src/platform/node/build/vite-manifest-watch-plugin.js`.
- Media itself (`src/modules/media/`) has its own list in its README, Toward Design Studio. Here it also adds the `media` script and `wrangler` in `package.json`, `allowBuilds` in `pnpm-workspace.yaml`, and the credential in `.github/workflows/checks.yml`.

## 10. Covers and share images

A picture on every card and every shared link, captured from the item itself. Documented in `src/platform/modules/prototypes/README.md` (Covers, Share images), `src/platform/context/publishing.md` and `src/platform/context/file-types.md` (Covers). Works without package 9: a deploy takes the pictures it lacks and puts them in the site, and the next one fetches those back, so only what changed is taken. Package 9 shares them with every computer too.

- What is shown: `src/platform/core/cover.ts` and `share.ts` and their tests, `cover` on a file type (`view/type.ts`), `file-types.js`, `src/platform/app/data/types.ts`, `src/platform/node/templates/prototype/meta.json`, the `meta` op in `src/platform/node/build/files/ops.js`.
- Which pictures are wanted: `src/platform/node/lib/covers.ts` and its test, with `drawn-from.ts`, which follows a view's imports so a key changes only with what it draws. Overview asks for a picture of every artifact, so a document, canvas or diagram is captured as its own page (`data-diagram-zoom` in `src/platform/app/diagrams/DiagramViewport.tsx` hides its controls). Taking and keeping them: `cover-pictures.ts`, `src/platform/node/cli/studio-covers.js` (`studio.js`), `src/platform/node/build/vite-covers-plugin.js`. The dev server takes the ones missing once files have been still for a minute. Taking them before a publish goes live, on the build itself: `--into`, `--published`, `--last`, `--within` and `--here`, with `publishCovers`, `fetchPublished`, `lastCovers` and `serveBuild` in `cover-pictures.ts` and its test, and `writeLinkPages` in `vite-social-metadata-plugin.js`.
- Cards without a picture draw the file itself, so Overview and the indexes work with no pictures at all: `capabilities.embeds` lists `prototypes/card` in `markdownFileType` (`src/platform/core/fileTypes.ts`), `diagrams/type.ts` and `canvas/type.ts`; `src/platform/app/docs/MarkdownEmbed.tsx` and `markdownFileModule.tsx`; `CanvasDrawing.tsx`, `useScene.ts`, `usePictures.ts` and `CanvasEmbed.tsx` in the canvas; `CoverIcon` in `ItemCover.tsx`, also under `LivePreview.tsx` (its `icon`); and `useDrawn` in `arrival.ts`, which leaves a preview that failed unseen, so its card keeps the icon.
- `vite.config.ts` adds the covers plugin.
- **Views on a canvas as pictures**, so a canvas of full-length pages pans smoothly, in Safari too. Goes into Design Studio 0.8 with its canvases. `shows` on a file type (`src/platform/core/fileTypes.ts`), `embedPictureId` and `smallPictureName` in `cover.ts`, `embedRequests` in `covers.ts`, the `embed` kind in `cover-pictures.ts`, `standin` in `ArtifactHost.tsx`, `whole` and `pages` for a view as tall as its page (`cover-pictures.ts`, `types.ts`, `build-manifest.js`, `view/preview/overflow.ts` and `nextWindow` in `cover.ts`, its message in `protocol.ts`, `main.tsx` and `PreviewHost.tsx`), `pnpm studio covers --browser` and the dev server taking an open canvas's pictures first, and in the canvas `pageFit.ts`, `viewPage.ts` and their tests, `tools.ts`, `cli.ts`, `useCanvasFile.ts`, `embeds.tsx`, `Canvas.tsx` (also Safari's pinch), `CanvasEmbed.tsx`, `liveViews.ts` and `opening.ts`. Documented in the canvas README, Pictures of views. A download carries them too (`src/platform/modules/prototypes/node/download.js`). Proposed in Design Studio pull request 159.
- Drawing them: `src/platform/app/items/arrival.ts` (how each one fades in), `src/platform/app/items/ItemCover.tsx` (with `src/platform/app/data/downloaded.ts` and `node/download.js` in Prototypes, which takes and carries them in a downloaded file), `PrototypeCard.tsx`, `src/platform/modules/systems/pages/SystemCover.tsx`, `SystemsIndex.tsx`, with a system's own `cover.tsx` (Systems README, Structure; Studio's is `src/platform/systems/studio/cover.tsx`). A system's cover is drawn live and could go first.
- Links: `src/platform/node/build/vite-social-metadata-plugin.js` and its test, and `share` in `studio.config.json`.

## Stays here

- **PM Studio's own identity** (`AGENTS.team.md`): `src/platform/app/shell/Logo.tsx` and the size it's shown at (`MainNav.tsx`, `ImmersiveBar.tsx`), `src/index.html`, and the icons and share image in `public/`.
- **Deploying**: `wrangler.jsonc`, `site-worker.js`, `public/_headers`, `.github/workflows/deploy.yml`, `.github/workflows/media-cleanup.yml`. `site-worker.js` runs for published functions (`src/modules/functions/`), and for videos, because Safari plays a video only from a server that answers for part of one, and for requests that match no file, so a missing asset is a 404 and never the app's page.
- **Team content in platform tests**: `agent-skills.test.js`, `contributor-preferences.test.js` and `src/platform/modules/systems/content/content.test.ts` name this studio's own system, since the samples they named were deleted.
- **Tooling**: `.claude/launch.json`, `sharp` and `packageManager` in `package.json`.
- **The Visuals chapter of the Manual**, `src/platform/modules/documentation/pages/visuals.md`, which travels with Visuals.
