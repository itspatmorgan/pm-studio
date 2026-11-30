# __LABEL__

A module for Design Studio. It adds a section of items at `/__ID__`, kept in `src/__ID__/`, one folder each.

- `module.ts` says what it is, and declares its item type: what an item is called, who changes one, which actions its menus offer and which files it offers.
- `app.tsx` is the rail button and the page listing the items. Each item opens in the platform's item viewer.
- `server.ts` holds its routes: `create` starts an item. `server.test.ts` runs them as the dev server does.
- [Use __LABEL__](skills/use-__ID__/SKILL.md) is its task procedure. AGENTS.md routes agents to it while the module is enabled.

This README is the entry point and technical contract. See the [module contract](../../platform/context/modules.md) for item types, module routes and extension points.

To reuse it in another studio, review and copy its source into the team module root, declare availability and dependencies, and run `pnpm studio sync`, `pnpm check`, and `pnpm build`.
