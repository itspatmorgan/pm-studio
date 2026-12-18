---
name: configure-studio
description: "Configure a running studio for the first time, update requested studio settings, or update the studio to a newer Design Studio release. Use setup-contributor for someone joining; installation has its own workflow."
---

## Scope and input

Use this skill when someone is ready to configure a running studio. The first-run install and launch steps are in the installation guide ([src/platform/context/installing.md](../../context/installing.md)); do not make configuration a prerequisite for launching the starter. Preserve existing work and confirmed choices.

Read the relevant configuration contract ([src/platform/context/config.md](../../context/config.md)) sections. Use manage-modules ([src/platform/skills/manage-modules/SKILL.md](../manage-modules/SKILL.md)) only when changing module availability or system registration or lifecycle. Run `pnpm studio status --json` and inspect current configuration. Settings live in `studio.config.json`; `pnpm studio configure` and Studio settings edit it, and `pnpm check` validates hand edits.

Distinguish initial configuration from a settings update. Missing dependencies or a stock name do not establish initialization intent. Collect only unresolved choices needed for the requested work. Initial configuration can include identity, personal or team use, toolkit materials, and supplied product context.

## Prepare and configure

1. Inspect the affected contributors, systems, and prototypes. Resume from actual state rather than restarting completed setup.
2. If registration is needed, follow setup-contributor ([src/platform/skills/setup-contributor/SKILL.md](../setup-contributor/SKILL.md)) in **registration-only mode**. Return here after identity verification.
3. Preview requested choices with `pnpm studio configure`, passing only the settings to change; omitted settings are kept (`pnpm studio --help` lists every option). Enable Contributors & Permissions before switching to team use, and provide registered Admin keys with `--admins key,key`. Preserve existing grants when resuming. Use `--recovery` only for authorized initial setup without an Admin or permission recovery. Apply confirmed choices with `--yes`; the command validates configuration and preserves existing prototype assignments. Restart the server as required.
4. If the person wants to curate or import a kit now, follow setup-design-system ([src/platform/modules/systems/skills/setup-design-system/SKILL.md](../../modules/systems/skills/setup-design-system/SKILL.md)). Reuse its representative prototype for final verification. If they choose to explore with an installed starter, preserve that choice and continue without requiring a replacement system.
5. If supplied product context needs saving, use maintain-documentation ([src/platform/skills/maintain-documentation/SKILL.md](../maintain-documentation/SKILL.md)) in the selected product system. Preserve platform personas, principles, and skills. Keep unresolved materials explicit.

The setup-design-system skill owns system migration and starter cleanup. Do not perform a second cleanup here.

Do not create a remote, push, or configure hosting without a request. Personal local use needs no GitHub account.

## Verify completion

For initial configuration, reuse the setup prototype or create one with `pnpm new` and inspect a view with the chosen system. Exercise Documents or Canvases when they are part of the requested setup, using their skills; skip disabled capabilities.

For a settings update, verify the changed settings and affected navigation or system behavior. Do not create artifacts merely to verify a name, tagline, or permission change.

Run `pnpm studio status --json` to confirm configuration and identity. Follow the Working in Studio section of `AGENTS.md` for build and save requirements. Inspect the affected local pages.

Use the UI for review when helpful. Save any context collected there in repository files.

Report completed choices, verified local links, and unresolved input. Leave the local app available. Missing materials block only the import or task that needs them. A usable studio with a chosen starter can complete initial configuration. Product context is curated when supplied; empty context and skills folders do not make setup incomplete.

## Update to a newer release

Follow manual upgrade guidance ([src/platform/context/ownership.md#updating-a-studio](../../context/ownership.md#updating-a-studio)). Preserve current work, use a separate branch, review the complete merge including cleanly merged content and settings, install and sync, then verify the affected workflows and production build. The release notes and Git history are the source of truth. Do not push or publish without a request.

When a release changes a module contract, update the studio's own modules (`src/modules/`) in the same change; there are no compatibility layers. Current changes:

- **Module routes use `defineRoutes`.** `ServerRoute` and `ModuleServer` are gone. Rewrite each team module's `server.ts` as `export default defineRoutes({ <route>: { allow, input, run } })` from `#studio/module` ([src/platform/context/modules.md#module-routes](../../context/modules.md#module-routes)). Annotate each `input` check's parameter as `(body: unknown)`. Use `asker.key`, `asker.id` and `asker.role` where a route read `me`, `meId` and `role`. Write the section's files through `content` instead of `fs`. Throw `RouteError` with the sentence to act on instead of building `{ status, body }`. Name an item by its permanent ID, with `item`, for routes its maintainers use. Test routes with `callRoute` from `#studio/server`.
- **A section's items are an item type.** `section.items` is an object with every field written out, replacing `items: 'prototypes'`, `byPerson`, `standalone` and an item section's `policy`: `noun`, `authority`, `grouping`, `system`, `actions` (listed in full), and `files` (`offer`, `last`, `heading`, `data`). `ModuleApp.sectionItem` is `ModuleApp.itemType`, with `policy` renamed `tree`. `pnpm check` names each missing field. `standalone` is gone: a page opens on its own in the immersive frame (next).
- **`studio.config.json` declares `frame`.** Add `"frame": { "local": "studio", "published": "immersive" }` (or the frames the team wants; `pnpm check` names it until it's there). `?immersive` is gone from addresses: remove it from any saved link, such as a Featured peek's `href` or a website's copy of it ([src/platform/modules/prototypes/README.md#frames](../../modules/prototypes/README.md#frames)).
- **`ModuleBuild.records` is `section.owns`.** Move each file name from `build.ts` `records` to `section.owns` in `module.ts`. Only Admins change those files.
