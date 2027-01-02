# Changes to the platform

This studio is the lab for [Design Studio](https://github.com/itspatmorgan/design-studio). These are the changes it carries on purpose to upstream-owned paths, grouped into packages in the order to propose them, easiest first. Each package is one upstream pull request unless it says otherwise, and lists what it needs, where it lives and what to settle first. What a change does and why is in the documents each package names; this file only says how to lift it out.

- **When merging a release**, go through the packages that touch the conflicting files. A package that arrived upstream comes off this list. `pnpm-workspace.yaml` has one `overrides` list here, with our linked kits and Design Studio's security fixes: Git can add a second without a conflict, and pnpm then reads neither.
- **When a platform file changes here**, add it to its package, or add a package.
- **When proposing one**, take its files from this list, leave out hunks that belong to other packages (shared files are listed in each), and add the changelog entry and Manual changes upstream asks for.

Design Studio 0.8.0 took in the canvas pictures, chrome surfaces, frames, Featured, covers and share images, and most of the fixes. 0.9 took in Media, Visuals and what modules needed from the platform for them. This studio runs those now, so its own versions are gone.

The platform names no team module. Where it needs to know something a module decides, the module declares it (`src/platform/context/modules.md`), so a package can go upstream without the module that prompted it.

## 1. Fixes

Small and independent: one pull request each.

- **A system shows itself first.** A system's own overview content (`intro` in `intro.tsx`) comes ahead of the counts, where it came after them: `pages/SystemOverview.tsx` and `context/interface.md` in `src/platform/modules/systems/`.
- **A theme names its own color groups.** A `@group` comment in `theme.css` makes a section of the Colors page, with a line on what it's for, so a system with its own color roles isn't sorted by guesswork. `themeTokens.ts` and its test, and `pages/foundations.tsx`, in `src/platform/modules/systems/`; documented in its README (Theme).
- **A cloud machine says who it works for.** `STUDIO_CONTRIBUTOR` names the contributor when an agent commits under its own name: `resolve-contributor.js` and its test and `setup-contributor.js` in `src/platform/node/cli/`, `src/platform/node/check/test.js`, `src/platform/context/contributor-scope.md`, and the Manual's `environment.md`.
- **One stage for pages that show one piece of work.** The visual page's header, its panel that folds and resizes (along the bottom, or on the right side the same way), and its small controls are shared parts, `src/platform/app/artifacts/Stage.tsx`, exported from `#studio/ui`; `VisualPage.tsx` uses them and looks the same. Another artifact's page can then match it.
- **A file can be its own card.** A file type whose files keep a still says `card: 'embed'`, so the studio takes no picture of them: `FileTypeSpec` in `src/platform/core/fileTypes.ts`, and `src/platform/node/lib/covers.ts`.
- **An edit shows up at once.** Any edit to a view or a document rebuilt every system's styles, and the page waited for them: about five seconds on a slow machine. Now the styles are left alone unless the edit adds a class (`stylesWhenChanged` in `vite-css-plugin.js` and its test, and `vite.config.ts`), documents aren't read for classes, and a rebuild that is needed costs about a sixth (`tailwind-theme.js` reads each selector once, `css-fit.js` keeps each system's theme until a file of it changes). The manifest waits for a pause in the editing of a view's code: `vite-manifest-watch-plugin.js`. A visual's version updates in place, where React loaded it again for its `visual` export: `src/platform/modules/visuals/lib/visual.ts`.
- **Checks and builds do shared work once.** The ownership check reads every file from Git in one process, not one each (`git-resource-identities.js`); the import checks follow a graph many files share once (`keep` in `api-environments.js` and `scope.js`, their test, `check-modules.js` and `vite-import-guard-plugin.js`); what cards' pictures are drawn from is compiled once and kept (`drawn-from.ts`); and a type check looks again only at what changed (`src/platform/node/check/typecheck.js`).
- **Studio's own theme doesn't retake every picture.** A view with a design system never shows Studio's theme, so a change there asks only for the pictures of documents, canvases and views with no system: `covers.ts` and its test, and `drawn-from.ts`, in `src/platform/node/lib/`. Every picture is taken once more when it arrives.
- **Saving data doesn't rebuild every style.** Design Studio skips a prototype's canvases and `meta.json` when it looks for class names. This studio also skips the JSON and HTML in its `_` folders, since its pages save there (posts, mixes, houses) and each save would rebuild every style. Upstream still reads them, because data can hold class names there: `vite-css-plugin.js` and its test in `src/platform/node/build/`. To settle first: how a studio says its data holds none.

## 2. CSS fitting

A system's `theme.css` can import a package's plain production CSS, scoped at build time (`cssFitting: 'fit'`). Documented in `src/platform/modules/systems/README.md`.

- `src/platform/node/lib/css-fit.js` and its test, `src/platform/node/build/vite-css-plugin.js`, `src/platform/modules/systems/spec.ts` and its test, `src/platform/node/templates/system/system.ts`, `src/platform/systems/studio/system.ts`, and the token reads in `build-manifest.js` and `check-modules.js`.
- `cssFitting` is a new required field in `system.ts`, so proposing it needs an upgrade step in the changelog.

### A system's own packages

Needs CSS fitting. A package a system keeps in its own folder is linked rather than copied, so edits show live, and is recognized by its `package.json` instead of by being in `node_modules`. Documented in `src/platform/modules/systems/context/libraries.md`.

- `ownPackageOf` in `src/platform/node/lib/system-dependencies.js`, used by `scope.js` (and `boundaries.test.js`), `css-fit.js`, `vite-css-plugin.js` and `vite-import-guard-plugin.js`; `fixtures/workspace-dependencies.js`, so a test's copy of the studio links its own.
- To settle first: the `overrides` in `pnpm-workspace.yaml` are written by hand and name this studio's packages. Upstream, the Studio CLI should write them, or a check should ask for a missing one.

## 3. Scenes

An address can open a declared state of the studio (`?studio-scene=`), a color mode for one load (`?studio-theme=`) or a frame (`?studio-frame=`), so a page of the studio can be shown live elsewhere. Documented in `src/modules/screens/README.md`. Lab only until Screens is proposed.

- `src/platform/app/shell/scenes.ts`, read by `appPrefs.ts`, `frame.tsx`, `CommandPalette.tsx`, `NewPrototypeDialog.tsx`, `PrototypeHeader.tsx` and `src/platform/node/build/vite-preview-theme-plugin.js`; a canvas opened alone, at one part of it (`Canvas.tsx`, `src/platform/modules/canvas/camera.ts`); `installStillness` on `#studio/runtime` (`src/platform/api/runtime.ts`).

## 4. More formats

A visual can be drawn at `video-screen` (1920 by 1200), for a video of a screen set in a page, and at `linkedin-banner` (1584 by 396) and `x-header` (1500 by 500), for a profile's banner: `src/platform/modules/visuals/lib/formats.ts`. To settle first: whether a studio should add formats in a file of its own, as its design systems add visual types.

## 5. Exports a module makes itself

A module can say which files it makes of a version, such as a recording's video, and Export offers those in place of a picture. Documented in `src/platform/context/modules.md` (Exports of its own).

- `ModuleExports` and its types in `src/platform/core/modules/index.ts` and `src/platform/api/module.ts`; `src/platform/node/lib/module-exports.js`; and in `src/platform/modules/visuals/`: `node/made.ts`, `node/export.ts`, `exportPlan.ts`, `exporting.ts`, `ExportDialog.tsx`, `saved.ts`, `server.ts`, `build.ts`, `visuals.ts` and the README. What was saved of a file that isn't a visual is listed too, with a link to it (`madeFiles` in `node/made.ts`).
- To settle first: Videos is its only user so far. Propose it with a second one, or with Videos.

## 6. Earlier work stays on its own computer

With Media on, a moving visual keeps only its current version's video in the cloud. An earlier one stays on the computer that made it and shows its still elsewhere.

- **The declaration**: `drafts` in `src/platform/core/modules/index.ts` and `src/platform/context/modules.md`.
- **Media** (`src/platform/modules/media/`): `node/drafts.ts`, `node/media.ts`, `node/cleanup.ts`, `node/cli.ts` (`pnpm media drafts`), `vite.ts`, `check.ts`, `app.tsx`, their tests, the README and the `use-media` skill, and the Manual's `media.md`.
- **Visuals** (`src/platform/modules/visuals/`): `node/drafts.ts` and its test, `build.ts`, and the README.
- A video's picture is its own still (`atRest` in `src/platform/core/cover.ts`, `covers.ts` and `cover-pictures.ts`; `videosIn` in `visuals/node/drafts.ts`), so an earlier version doesn't change when it's pointed at or opened.

## 7. The add menu names things once

The "+" beside Artifacts lists what it makes by name (Canvas, Document), without "New" on each and in groups: what prototypes are mostly made of, a studio's own extras, then Folder. Each kind declares its place (`menu`), which a type that can be made now has to. A folder's right-click menu still says "New canvas".

- `src/platform/core/fileTypes.ts` and its test, `src/platform/app/modules.ts`, the `type.ts` of View, Canvas and Diagrams, and `src/platform/context/file-types.md`.
- `src/platform/app/files/FileTree.tsx`, `src/platform/modules/prototypes/viewer/fileTreePolicy.ts`, `src/platform/modules/systems/content/pages/newKinds.ts`, `src/platform/modules/visuals/artifact.tsx`, and the `create` label in `src/platform/context/modules.md`.

## 8. Writing on a document's page

A document is written on its own page in a local studio: it looks as the reader does, saves by itself, and merges with an agent's changes to the file. Documented in `src/platform/modules/document/README.md` (Writing on the page).

- **The editor**: `src/platform/app/docs/editor/` and its tests, `DocumentPage.tsx` and `documentEditor.ts` beside it, and `markdownFileModule.tsx`, which opens them. `@codemirror/merge` and `github-slugger` in `package.json`.
- **What it shares with the reader and the source editor**: `DocToc.tsx`, `Prose.tsx` and `markdownComponents.tsx` in `src/platform/app/docs/`, `src/platform/app/source/access.ts` and `ArtifactSource.tsx`, and `src/platform/core/source/sourceTheme.ts`.
- **Guidance**: the `write-document` skill, `src/platform/context/maintainers/source.md`, and the Manual's `prototypes.md` and `questions.md`.
- To settle first: a system's own documents open in it too, and the Manual's chapters don't.

## 9. Pointing

An agent reads what the person has open and selected with `pnpm studio here`, and `--click` has them click one thing on a page or in a view. Documented in `src/platform/context/pointing.md`.

- **The app**: `src/platform/app/pointing/`, shown by `App.tsx`; its entry in `CommandPaletteDialog.tsx`; `usePointing` in `src/platform/api/data.ts`.
- **The command**: `studio-here.js` and `studio.js` in `src/platform/node/cli/`, `src/platform/node/lib/running.js` and its test, `src/platform/node/build/vite-pointing-plugin.js`, and `vite.config.ts`.
- **What each page adds**: `DocumentEditor.tsx` (package 8), `Canvas.tsx` and `agent.ts` in Canvas, and `VisualPage.tsx` in Visuals.
- **Guidance**: `src/platform/AGENTS.md`, the `use-canvas` skill, and the Manual's `agent.md`.

## 10. Sources in Media

What a hosted file was made from is kept for everyone and downloaded only when asked for, so work goes on from another computer without everyone downloading it. Documented in `src/platform/modules/media/README.md` (Sources).

- **Media** (`src/platform/modules/media/`): `SOURCES`, `pull` with paths and `drop` in `node/media.ts` and its test, `node/cli.ts`, `app.tsx`, the README, the `use-media` skill, and the Manual's `media.md`.

## 11. Versions, one of them current

A visual is a list of versions: the newest is current unless an older one says so, and each can carry a note that says why it was made. This replaces picking, rejecting, directions, status filters, Tune on a visual, and the letter shortcuts. The panel of thumbnails along the bottom stays, and any version there can be folded. Documented in `src/platform/modules/visuals/README.md` (Reviewing versions).

- **Shared**: `src/platform/app/artifacts/Stage.tsx`, which loses the pill and sheet a direction was written in.
- **Visuals** (`src/platform/modules/visuals/`): what a version declares (`lib/visual.ts`, `declaration.ts`, `visuals.ts`, `build.ts`), `VisualPage.tsx`, `VersionsPanel.tsx`, `Fitted.tsx`, `server.ts`, `shared.tsx`, `words.ts`, `exportPlan.ts`, `node/drawing.ts`, their tests, the README, the `use-visuals` skill, and the Manual's `visuals.md` and `media.md`.
- To settle first: a studio with visuals has `status` and `direction` in its files. A release needs to bring them over: drop a pick on the newest version, turn one on an older version into `current: true`, and move each `direction` to the next version's `note`. No drawing changes, so its pictures and exports stay valid.

## 12. Adjustments

A visual's version can leave parts of its drawing open to setting by hand, in a panel on the right that any page with a stage can use. Documented in `src/platform/modules/visuals/README.md` (Adjustments).

- **The panel**: `src/platform/app/artifacts/Adjustments.tsx` and `StagePanel`'s `pinned` (`Stage.tsx`), on `#studio/ui`, with Reset, Save and Save as the next version (`saving`) for any page to fill in, which takes the place of `StagePanelButton` and `StagePanelRoom` there.
- **DialKit's panel** (`src/platform/modules/dialkit/`): `lib/panel.tsx` and the README, for the same close and reset buttons in both.
- **Visuals** (`src/platform/modules/visuals/`): `lib/adjust.ts`, `node/adjust.ts` and its test, `VisualAdjustments.tsx`, `VisualPage.tsx`, `Playback.tsx`, `lib/visual.ts`, `lib/index.ts`, `visuals.ts`, `build.ts`, `server.ts`, the README, the `use-visuals` skill, and the Manual's `visuals.md`.

## 13. The Media page

Each prototype has a page of the static files it keeps outside Git: captures saved from its artifacts and assets stored to use in them, and what uses each, to find, download or delete. It replaces Visuals' Exports page, and Save to cloud is now Save to Media. Documented in `src/platform/modules/media/README.md` (The Media page).

- **The declarations**: `prototypePages`, `madeFrom` and `unmade` in `src/platform/core/modules/index.ts`, `MadeFile` in `src/platform/api/module.ts`, `src/platform/context/modules.md`, and `prototypePages` in `src/platform/node/build/vite-files-plugin.js` and `src/platform/node/lib/module-routes.ts`.
- **Media** (`src/platform/modules/media/`): `MediaPage.tsx`, `items.ts`, `status.ts`, `node/files.ts`, `node/where.ts` and their tests, `node/media.ts` (`drop` clears empty folders), `check.ts` and its test (code isn't kept in Media), `server.ts`, `app.tsx`, `module.ts`, the README, the `use-media` skill, and the Manual's `media.md`.
- **Studio's system** (`src/platform/systems/studio/`), on `#studio/components`: `TableSortHead` and a `stickyHeader` for Table, `indeterminate` for Checkbox, and Skeleton with its `--animate-pulse` in `styles/theme.css`.
- **The selection bar**: `src/platform/app/items/SelectionBar.tsx`, on `#studio/ui`, taken out of `PrototypeOverview.tsx` for both to use.
- **Visuals** (`src/platform/modules/visuals/`): `node/saved.ts`, `node/drafts.ts`, `build.ts`, `artifact.tsx`, `app.tsx`, `server.ts`, `exporting.ts`, `shared.tsx`, the menus and dialog that say Save to Media, the README, and the Manual's `visuals.md`. `SavedExports.tsx` goes.

## 14. Prototypes live in one place

A module could once keep prototype-shaped folders in a section of its own (`section.items`, `byPerson`, and `policy: 'maintainers'`), with its own addresses, permissions and place in the manifest. Nothing has used it since Visuals moved into prototypes, so it's gone, and who may change what is one rule: a prototype is its owner's and the Admins'.

- **The declaration**: `section` in `src/platform/core/modules/index.ts`, `globs.ts` and `routes.ts` beside it, and `src/platform/context/modules.md`.
- **Permissions and places**: `permissions.ts` and `roots.ts` in `src/platform/core/`, `src/platform/node/build/files/`, `module-routes.ts`, `modules.js` and `scope.js` in `src/platform/node/lib/`, and `check-scope.js` and `check-modules.js` in `src/platform/node/check/`.
- **The index and what reads it**: `manifest.sections` in `build-manifest.js`, the Vite plugins beside it, `src/platform/app/data/`, the `/$contributor/$prototype` addresses in `src/platform/app/router.tsx`, and Prototypes, Canvas, DialKit and Systems.
- To settle first: a team's own module may declare these fields. `pnpm check` names each one and says to delete it, and the changelog needs to say where its folders go: into `src/prototypes/<person>/`.

## 15. The index is rebuilt in parts

An edit inside a prototype rebuilds that prototype's part of the manifest, and the rest is used as it was. Nothing in the manifest or its format changes.

- **The parts**: `src/platform/node/build/manifest/` (files as artifacts, everything that isn't a prototype, pictures, and what a kept part printed), split out of `build-manifest.js`, and `build-manifest.integration.test.js`, which holds a rebuild to what a whole build gives.
- **Types**: the parts are checked against `src/platform/app/data/types.ts`, whose imports are relative so Node's type check can read it, with JSDoc types in `systems.js`, `frontmatter.js` and `css-fit.js`.
- **A fix**: a prototype follows an edit to its system's screens without restarting the dev server.
- To settle first: it follows package 14, which touches the same file.

## 16. Faster checks

The type check, the other checks and the tests do less work for the same answers, and GitHub stops fetching what nobody sees. Nothing about a studio changes.

- **Types**: `typecheck.js` runs TypeScript's native compiler (7), installed as `typescript-native`. `typescript` stays at 6 for the code that reads source through its API.
- **What's read once**: `imports.js`, `scope.js`, `api-environments.js` and `theme-usage.js` in `src/platform/node/lib/`, and `check-modules.js`, keep what they parsed and resolved, and parse only files that can hold what they look for.
- **Cards' pictures**: `STUDIO_PICTURES=none` (`build-manifest.js`, `checks.yml`, `publishing.md`) builds without them, and `studio covers --into` saves only pictures the build lacked.
- **Tests**: `fixtures/studio.js` copies a studio without its prototypes or its saved type check, `fixtures/vite-server.js` leaves out what a loaded module doesn't need, and `captureCovers` takes its waits as an option.
- **A fix**: release tests no longer overwrite the studio's own saved type check.
- **Downloads that stall**: `pull` in `src/platform/modules/media/node/media.ts`, with its test, asks again for a hosted file that stops partway, which once held up a deploy for good.
- **Where media is kept**: setup (`node/setup.ts`, `node/cloudflare.ts`, `node/cli.ts` and the test, the README and the `set-up-media` skill, all in `src/platform/modules/media/`) asks for a location before making a bucket, since Cloudflare otherwise picks the nearest to whatever computer runs it, for good. Naming another bucket in `media.config.json` counts as a different gateway, so setup deploys it.
- To settle first: `typescript-native` goes, and `typescript` moves to 7, once 7 has an API for reading source.

## 17. File routes that say who may call them

The dev server's 14 routes for files and prototypes each declare who may call them, check their input and do their work, as modules' routes do. What the app sends and gets back stays the same.

- **The routes**: `src/platform/node/build/files/routes.ts`, out of `vite-files-plugin.js`, which serves them. Who may change what stays in `files/policy.js`.
- **Their test**: `src/platform/node/lib/file-routes.integration.test.js` asks for them as the app does, as an owner, someone else and nobody.

## 18. Type checks for the platform's JavaScript

`pnpm build` and `pnpm check:types` check the types in the platform's own `.js` tooling too. A parameter that doesn't say its type may still be anything.

- **The check**: `tsconfig.tools.json`, run by `src/platform/node/check/typecheck.js`. It leaves out tests, templates, and Media's gateway, which runs on Cloudflare with Cloudflare's types.
- **Reading a system's declaration**: `src/platform/node/lib/system-declaration.js`, so its readers know what one holds.

## Stays here

- **PM Studio's own identity** (`AGENTS.team.md`): `src/platform/app/shell/Logo.tsx` and the size it's shown at (`MainNav.tsx`, `ImmersiveBar.tsx`), `src/index.html`, and the icons and share image in `public/`.
- **Deploying**: `wrangler.jsonc`, `site-worker.js`, `public/_headers`, `.github/workflows/deploy.yml` and `shelf.yml`. `site-worker.js` runs for published functions (`src/modules/functions/`), for any video the site carries itself, because Safari plays a video only from a server that answers for part of one, and for requests that match no file, so a missing asset is a 404 and never the app's page.
- **Team content in platform tests**: `agent-skills.test.js`, `contributor-preferences.test.js` and `src/platform/modules/systems/content/content.test.ts` name this studio's own system, since the samples they named were deleted.
- **Tooling**: `.claude/launch.json`, `sharp` and `packageManager` in `package.json`.
- **Experiments that are modules of this studio** (`src/modules/`): Screens, Videos (in `src/modules/film/`, with its `film` command), Functions, Story (a case study's document written from its storyboard), Public shelf (hosted files released for itspatmorgan.com, with its `shelf` command) and Cutting room (a folder beside the studio for heavy experiments, with its `cutting-room` command in `package.json`). They use the public API only.
