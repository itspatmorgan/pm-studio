# Changes to the platform

This studio is the lab for [Design Studio](https://github.com/itspatmorgan/design-studio). These are the changes it carries on purpose to upstream-owned paths, grouped into packages in the order to propose them, easiest first. Each package is one upstream pull request unless it says otherwise, and lists what it needs, where it lives and what to settle first. What a change does and why is in the documents each package names; this file only says how to lift it out.

- **When merging a release**, go through the packages that touch the conflicting files. A package that arrived upstream comes off this list.
- **When a platform file changes here**, add it to its package, or add a package.
- **When proposing one**, take its files from this list, leave out hunks that belong to other packages (shared files are listed in each), and add the changelog entry and Manual changes upstream asks for.

Design Studio 0.8.0 took in the canvas pictures, chrome surfaces, frames, Featured, covers and share images, and most of the fixes, so what's left of those is only the part that needs something below.

The platform names no team module. Where it needs to know something a module decides, the module declares it (`src/platform/context/modules.md`), so a package can go upstream without the module that prompted it.

## 1. Fixes

Small and independent: one pull request each.

- **Tests own their content.** A team's own items decided the release suite. In `src/platform/node/lib/`: `fixtures/section-content.js`, `fixtures/artifacts.js`, and the `artifact-foundation`, `boundaries`, `module-removal` and `onboarding` integration tests; `reference-links.test.js` follows `MODULE_DIRS`, so an enabled team module passes. `releaseKeptFiles` belongs with package 6.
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

## 3. Views opened with settings

A view opens from settings in its address, in the app, embedded, or drawn from Node. Documented in the Prototypes and Views READMEs.

- `useSearchParams` in `src/platform/modules/prototypes/lib/index.ts`.
- `EmbedProps.search` and `EmbedProps.interactive` in `src/platform/app/data/fileTypeModule.ts`, passed by `src/platform/app/artifacts/ArtifactHost.tsx` to `ViewEmbed.tsx` and `preview/PreviewHost.tsx`; the preview configuration's required `inert` in `preview/protocol.ts` (and its test) and `preview/main.tsx`.
- `preview/address.ts`, free of browser types, with `previewUrl` on `#studio/server`.

## 4. Scenes

An address can open a declared state of the studio (`?studio-scene=`), a color mode for one load (`?studio-theme=`) or a frame (`?studio-frame=`), so a page of the studio can be shown live elsewhere. Documented in `src/modules/screens/README.md`. Lab only until Screens is proposed.

- `src/platform/app/shell/scenes.ts`, read by `appPrefs.ts`, `frame.tsx`, `CommandPalette.tsx`, `NewPrototypeDialog.tsx`, `PrototypeHeader.tsx` and `src/platform/node/build/vite-preview-theme-plugin.js`; a canvas opened alone, at one part of it (`Canvas.tsx`, `src/platform/modules/canvas/camera.ts`); `installStillness` on `#studio/runtime` (`src/platform/api/runtime.ts`).

## 5. Module contracts

What lets a module have its own section, items, pages and server routes on the same footing as Prototypes. Documented in `src/platform/context/modules.md`, `src/platform/context/file-types.md` and `src/platform/context/maintainers/resource-identity.md`. One proposal, best sent as these pull requests in order. Upgrade steps are in `src/platform/skills/configure-studio/SKILL.md`.

1. **Extension points read one way.** `src/platform/app/extensions.ts`, `src/platform/app/modules.ts`, `src/platform/app/docs/DocumentationHeader.tsx`, `src/platform/app/pages/home/Home.tsx`, `src/platform/app/shell/CommandPaletteDialog.tsx`.
2. **Item types.** `section.items` declares what an item is called, who may change it, its grouping, its menu's actions and its files. `src/platform/core/modules/index.ts` with `item-types.test.ts` and `modules.test.ts`, `src/platform/api/module.ts`, `src/platform/core/modules/globs.ts` and its test, `src/platform/core/permissions.ts` and its test, `src/platform/app/data/modules.ts`, `src/platform/modules/prototypes/module.ts`, `src/platform/node/lib/modules.js`, `studio-runtime.js`, `check-scope.js`, `section-authority.integration.test.js`, `source-permissions.test.js`; in `src/platform/modules/prototypes/`: `viewer/usePrototypeActions.tsx`, `viewer/PrototypeNav.tsx`, `viewer/PrototypeHeader.tsx`, `viewer/DeletePrototypeDialog.tsx`, `viewer/RenamePrototypeDialog.tsx`; `FileTree.tsx`, `src/platform/app/shell/FileActionItems.tsx`.
3. **Permanent addresses for every section's items.** `itemAddress` and `parseItemAddress` in `src/platform/core/resourceIdentity.ts` and `itemSection` in `src/platform/core/roots.ts` are the one place an address is written or read, used by `src/platform/app/artifacts/artifactLinks.ts`, `src/platform/app/data/manifest.ts`, `src/platform/app/router.tsx`, `build-manifest.js`, `src/platform/modules/canvas/cli.ts` and `agent.ts`. Identity: `resource-identity-audit.js`, `prototype-identification.js`, `studio-identity.js`, `resourceReferences.test.ts`. Renaming a section item (`src/platform/app/data/files.ts`) is a fix that comes with it.
4. **Routes.** `defineRoutes` in `src/platform/core/modules/routes.ts`, run by `src/platform/node/lib/module-routes.ts` (and its test) and `src/platform/node/build/vite-files-plugin.js`, on the new `#studio/server` (`src/platform/api/server.ts`, `src/platform/core/modules/boundaries.ts`). Systems, DialKit and Onboarding's `server.ts` moved onto it.
5. **Modules that work with others.** `worksWith`, checked by `src/platform/node/lib/module-works-with.js` (and its test) from `src/platform/node/check/check-modules.js`.
6. **An item's files shown elsewhere.** A build describes its files (`describes`), which `ArtifactEmbed.tsx`, `ArtifactHost.tsx`, and the canvas's `tools.ts`, `embeds.tsx`, `CanvasEmbed.tsx` and `cli.ts` read (`src/platform/modules/document/README.md`); `placeArtifact` (`src/platform/app/data/placeArtifact.ts`, the canvas's `addToCanvas.ts` and `open.tsx`) puts one on a canvas.
7. **Folder artifacts.** An artifact type that is a folder of files (`ModuleSpec.folderArtifact`, `ModuleBuild.manifest`'s `folders`) shown as one card on Overview, and pages a module adds to prototypes (`ModuleApp.prototypePages`). Contract and checks: `src/platform/core/modules/index.ts` with `folder-artifacts.test.ts`, `src/platform/node/build/place-folders.test.js`, `src/platform/core/cover.ts` (pictures asked for by an item's permanent ID). Build: `build-manifest.js`, `vite-manifest-watch-plugin.js`, `vite-files-plugin.js`. Routes about a prototype: `src/platform/core/modules/routes.ts`, `src/platform/node/lib/module-routes.ts` and its test. App: `extensions.ts`, `modules.ts`, `router.tsx`, `data/types.ts`, `src/platform/app/files/FileTree.tsx`, `src/platform/app/data/manifest.ts`, `src/platform/api/module.ts` and `ui.ts`; in `src/platform/modules/prototypes/viewer/`: `PrototypeOverview.tsx`, `PrototypePages.tsx`, `PrototypeNav.tsx`, `PrototypeLayout.tsx`, `fileTreePolicy.ts`; `src/platform/modules/systems/content/fileTreePolicy.tsx`. Who may change what is in a prototype, asked by both halves: `src/platform/node/lib/prototype-ownership.js`, `src/platform/node/build/files/policy.js`. Overview can go first, on its own; its pictures need package 7.
8. **Shared pieces on the public API.** `src/platform/app/items/ActionMenu.tsx`, now behind `PrototypeCardMenu.tsx` and `SystemMenu.tsx`; `CollectionCard.tsx`'s `cover`; `DialogPopup`, `Toggle` and `Kbd`; names from file names in `src/platform/core/names.ts` and its test; `src/platform/api/components.ts`, `data.ts`, `files.ts`, `ui.ts`. Add only what an upstream module uses.

### Featured

Design Studio has the board since 0.8.0. Here it also features the artifacts a module makes (item 7), at the size each is drawn at (item 6), and its route uses `defineRoutes` with `section.owns` (items 2 and 4), where Design Studio's has its own checks in `node/featured.ts`.

- In `src/platform/modules/prototypes/`: `featured/feature.ts` and `featured.ts`, `node/featured.ts`, `server.ts` with its test (in place of `node/featured.test.ts`), `module.ts`, `viewer/usePrototypeActions.tsx`.

## 6. Files kept outside Git

What a module that hosts files needs from the platform. Documented in `src/platform/context/modules.md` (build.ts and Files the platform runs whole) and `src/platform/context/assets.md`.

- `ModuleBuild.prepare` and `keeps` (`src/platform/core/modules/index.ts`, `build-manifest.js`), `uses.ts` (`src/platform/node/lib/module-uses.js`, `studio-settings.js`, `studio-runtime.js`), `useFileStatus` (`app/modules.ts`, `app/extensions.ts`), `moduleEnabled` on `#studio/server`, and `section.owns` in `src/platform/node/build/vite-manifest-watch-plugin.js`.
- An image given to a canvas goes to the module's folder when it can take it (`keeps.takesFiles`), and to `images/` otherwise: `src/platform/node/build/files/images.js` and its test, `vite-files-plugin.js`.
- Media itself (`src/modules/media/`) has its own list in its README, Toward Design Studio. Here it also adds the `media` script and `wrangler` in `package.json`, `allowBuilds` in `pnpm-workspace.yaml`, and the credential in `.github/workflows/checks.yml`.

## 7. Covers and share images, for modules

Design Studio has covers, share images and a canvas's views as pictures since 0.8.0. These are the parts that need the packages above. Documented in `src/platform/modules/prototypes/README.md` (Covers, Share images).

- Pictures a module asks for, of its own items or folder artifacts (`covers` and `shares` from `ModuleBuild.manifest`): `src/platform/core/cover.ts`, `share.ts`, `covers.ts`, `build-manifest.js`. Needs items 6 and 7 of package 5.
- Pictures a module keeps for everyone (`ModuleBuild.covers`), with `--keys` and `--here`: `cover-pictures.ts` and its test, `studio-covers.js`, `vite-covers-plugin.js`, `drawn-from.ts`, and `node/download.js` in Prototypes. Needs package 6.
- A cover that is a page of the studio itself (`FileTypeSpec.cover` as a function): `src/platform/core/fileTypes.ts` and `covers.ts`. Lab only, with Screens.
- A picture of a page opens it with `?studio-frame=alone` (package 4), where Design Studio opens it floating with saving off.
- The share pages of a module section's items: `vite-social-metadata-plugin.js`. Needs item 3 of package 5.

## Stays here

- **PM Studio's own identity** (`AGENTS.team.md`): `src/platform/app/shell/Logo.tsx` and the size it's shown at (`MainNav.tsx`, `ImmersiveBar.tsx`), `src/index.html`, and the icons and share image in `public/`.
- **Deploying**: `wrangler.jsonc`, `site-worker.js`, `public/_headers`, `.github/workflows/deploy.yml`, `.github/workflows/media-cleanup.yml`. `site-worker.js` runs for published functions (`src/modules/functions/`), and for videos, because Safari plays a video only from a server that answers for part of one, and for requests that match no file, so a missing asset is a 404 and never the app's page.
- **Team content in platform tests**: `agent-skills.test.js`, `contributor-preferences.test.js` and `src/platform/modules/systems/content/content.test.ts` name this studio's own system, since the samples they named were deleted.
- **Tooling**: `.claude/launch.json`, `sharp` and `packageManager` in `package.json`.
- **The Visuals chapter of the Manual**, `src/platform/modules/documentation/pages/visuals.md`, which travels with Visuals.
