# Team guidance

This is Patrick's personal studio, and it doubles as the lab for Design Studio ([itspatmorgan/design-studio](https://github.com/itspatmorgan/design-studio)).

- Bigger or more experimental Design Studio features start here, built and used with Patrick's real content, especially when testing them needs new content of his own.
- Prefer team-owned paths (`src/modules/`, `src/systems/`) for experiments so taking a new Design Studio release stays clean. Change upstream-owned paths only when the experiment needs it, and say so in the PR.
- Once an experiment holds up on real work, package it and propose it upstream as a Design Studio PR, generalized for the range of people and teams who use the open-source version: no Patrick-specific content, names, or settings.
- Not everything goes through the lab. Higher-certainty features are built directly in Design Studio, and platform bugs are fixed there first, then arrive here with the next release.

## Lab changes to the platform

Changes to upstream-owned paths that this studio carries. Review each one when merging a Design Studio release.

- **CSS fitting** (TASK-169): `cssFitting` in `system.ts` (`src/platform/modules/systems/spec.ts`, the system template, Studio's own `system.ts`), `src/platform/node/lib/css-fit.js` and its test, the calls to it in `src/platform/node/build/vite-css-plugin.js` (which exports `themeOf`) and `src/platform/node/build/build-manifest.js`, and `src/platform/node/check/check-modules.js`, which validates tokens from `themeOf` so imported tokens count. Documented in `src/platform/modules/systems/README.md`.
- **Team module documents test** (Studio in Studio): `src/platform/node/lib/reference-links.test.js` expected every enabled module's documents under `src/platform/modules/`; it now follows `MODULE_DIRS`, as the build does, so an enabled team module (Screens) passes. A platform test fix to send upstream.
- **Scenes and address theme** (Studio in Studio): `src/platform/app/shell/scenes.ts` (`isScene`, `addressTheme`, exported as `isScene` from `#studio/ui`), the address theme in `useColorMode` (`src/platform/app/shell/appPrefs.ts`) and in `installPreviewTheme` (`src/platform/node/build/vite-preview-theme-plugin.js`), and three scenes: `new-prototype` (`src/platform/modules/prototypes/gallery/NewPrototypeDialog.tsx`), `prototype-actions` (`src/platform/modules/prototypes/viewer/PrototypeHeader.tsx`) and `command-palette` (`src/platform/app/shell/CommandPalette.tsx`). `?studio-scene=<id>` opens a declared state and `?studio-theme=light|dark` sets the mode for one page load without saving it, so a screen can show either live. `installStillness` (from `src/platform/modules/view/preview/still.ts`) is also exported from `#studio/runtime`, so screens hold still on a canvas as views do. Documented in `src/modules/screens/README.md`.
