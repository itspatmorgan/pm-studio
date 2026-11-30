---
name: build-module
description: "Build a new capability as a team module: a section of items, pages, routes and tests, using only the public API. Use manage-modules to install, enable, or remove modules."
---

# Build a module

Read the [module contract](../../context/modules.md): its public API, item types, module routes, and extension points. Read [Principles](../../context/principles.md) before deciding what the module declares.

## Shape it

- Decide what the capability is. A **section of items** is a kind of thing people make, review, or curate, one folder each (`--items`). A **page or tool** has no items of its own.
- Name it: an ID (lowercase, dashes), a label, and for items, what one is called and many.
- Ask only when the shape or name is unclear from the request.

## Scaffold it

1. Preview `pnpm studio create-module <id> --label "<Label>" [--items]`, then apply it with `--yes`. The scaffold writes every required field, a page, and for items a `create` route and its test.
2. For items, declare the item type in `module.ts`:
   - its noun and its authority: maintainers for a team's work, owner only for a section grouped by person;
   - the platform actions its menus offer, listed in full;
   - what an item offers to make, the folders kept last, and the heading over its files.
3. Declare studio-wide files the section keeps at its top in `section.owns`; only Admins change them.
4. With an item page of its own (`itemType.landing`), an item needs no first file: drop `notes.md` from `create`.
5. The dev server reads `module.ts` once, as it starts. After editing it, restart the dev server.

## Build it

- Don't name your own files after a capability file (`type.ts`, `open.tsx`, `loader.ts`, `references.ts`, `server.ts`, `check.ts`, `build.ts`, `detach.ts`, `cli.ts`, `lib/`): the platform runs them by name.
- Import the platform only through `#studio/*`. Use Studio's components and the shared item pieces (`ItemGrid`, `CollectionCard`, `ItemMenu`, `ActionMenu`) before drawing your own.
- Add to the app through the extension points in the module contract's reference; `itemType` in `app.tsx` holds an item's own page, file-tree changes, and how its files are described elsewhere.
- Write routes with `defineRoutes`:
  - say who may call each (`allow`);
  - check input with `(body: unknown) =>` and return it typed;
  - name items by permanent ID;
  - write through `content`, never `fs` directly.
- An item's own data file (a JSON beside its `meta.json`) has no up-to-date path into the app yet: the manifest rebuilds when `meta.json` changes, not other files. Record it as a gap and say how the module reads the file instead. Use `build.ts` for data the app needs across items.
- When the public API lacks something the module needs, record the gap in the module's README and say so. Don't import a private platform file, and don't change `src/platform/` for one module.

## Prove it

- Test routes with `callRoute` from `#studio/server`, and other logic with `node:test`, beside the code.
- Run `pnpm typecheck`, `pnpm check`, `pnpm test`, and `pnpm build`. `pnpm check` doesn't typecheck.
- Open the module in the app and use each flow the way a person would: start an item, open it, rename it, use its menu. Fix what doesn't work before reporting.
- Write the README as the module's contract, and its `use-<id>` skill as the procedure for using it. Run `pnpm studio sync`.
