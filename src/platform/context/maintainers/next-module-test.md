# The next-module test

Whether a new capability can be built as a team module from the platform's public contracts alone. Run it before packaging platform changes for a release, and whenever the module contract changes. An agent with no other context builds the brief below by following the [build-module skill](../../skills/build-module/SKILL.md).

It passes when:

- the module works in the app;
- `pnpm check`, `pnpm test` and `pnpm build` pass;
- nothing under `src/platform/` changed, except reviewed additions to `src/platform/api/`.

Every change the agent needed outside its module is a gap in the platform. Record each with the run.

## The brief

Build **Moodboards** as a team module with the ID `moodboards`.

- A moodboard is an item in its own section at `/moodboards`, kept in `src/moodboards/<board>/`. People make moodboards together, so a board's maintainers change it.
- A board collects references: each reference has a title, a link (an https URL) and a short note. A board keeps its references in one file, `references.json`, in its folder.
- The section's page lists the boards as cards, each showing how many references it holds, and starts a new board from a title.
- A board's own page, at its address, lists its references and lets a maintainer add one (title, link, note) and remove one. Adding and removing go through the module's routes, which only the board's maintainers may call.
- The board's menus offer Reveal in Finder, Copy link, Rename, Archive and Delete, and nothing else.
- Test the routes, including that someone who doesn't maintain a board can't add to it.

## Runs

Record each run: the date, the agent, whether it passed, and the gaps it found.

### 2026-11-30: passed

A fresh agent followed the build-module skill alone. The module worked in the app: starting, opening, adding and removing references, live file edits, the listed menus, archive, delete. Typecheck, check, tests (with six route tests) and the build passed, and nothing under `src/platform/` changed.

Gaps found:

- **Renaming a section item showed an error.** The reply named the item by its folder, which `prototypeResult` looked up as a permanent ID. This was a platform bug, also in Visuals; fixed.
- **An item's own data file (`references.json`) has no up-to-date path into the app.** The manifest rebuilds when `meta.json` changes, not other files. The module read the files with its own Vite glob instead, which puts them in the main bundle. Closed since: an item type lists them in `files.data`, and the manifest rebuilds when one changes.
- **The item navigation shows "System · None"** for an item type with no system. Closed since: an item type declares `system: 'none'`, and the row isn't shown.
- **Docs.** The scaffold pointed to an "Item types" section that didn't exist, and the skill didn't name the capability file names a module can't use for its own code. It also didn't say that `pnpm check` doesn't typecheck, that an item with its own page needs no first file, or that `module.ts` edits need a dev server restart. All of these are now covered.

