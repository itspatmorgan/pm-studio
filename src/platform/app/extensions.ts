// What the enabled modules contribute to the app, read one way: extensions(point). The module registry (modules.ts)
// loads every module's app.tsx and hands the list over here once, as the app starts (StudioRoot.tsx loads it before
// the router), so code that reads contributions, including code the public API exports to modules (the item menu,
// artifact resolution), never imports the registry and every module's app with it. The points and their contracts are
// listed in core/modules/extension-points.ts.
import type { ModuleSpec } from '@/platform/core/modules';
import type { Artifact, Manifest, Prototype } from '@/platform/app/data/types';
import type { ArtifactActionContext } from '@/platform/app/data/fileTypeModule';
import type { InstalledModule, ItemActionId, ModuleApp } from '@/platform/app/modules';

let installed: readonly InstalledModule[] = [];

/** Called once, by modules.ts, with the enabled modules' apps in `order`. */
export const installModuleApps = (apps: readonly InstalledModule[]) => {
  installed = apps;
};

/** Every enabled module that contributes to `point`, in the modules' `order`, with what it contributes. */
export function extensions<P extends keyof ModuleApp>(
  point: P,
): { spec: ModuleSpec; value: NonNullable<ModuleApp[P]> }[] {
  return installed.flatMap(({ spec, app }) => (app[point] == null ? [] : [{ spec, value: app[point]! }]));
}

/** The enabled modules with an app, in `order`: for the rail and the places that list modules themselves. */
export const installedModules = (): readonly InstalledModule[] => installed;

/** How the items of a module's section open (ModuleApp.sectionItem), by the section's key, if it says. */
export const sectionExtension = (key: string) =>
  extensions('sectionItem').find(({ spec }) => spec.section?.key === key)?.value;

/** Whether an item's menu offers one of the platform's actions: every one, except those its section leaves out. */
export const offersAction = (sectionKey: string, id: ItemActionId) =>
  !sectionExtension(sectionKey)?.omitActions?.includes(id);

/** What an item's section says about one of its files, for the places that show it elsewhere, or nothing. */
export const describeArtifact = (proto: Prototype, item: Artifact, manifest: Manifest) =>
  sectionExtension(proto.contributorKey)?.describe?.(proto, item, manifest);

/** What the enabled modules add to an item's menu in the file tree (ModuleApp.artifactActions), each kept to its IDs. */
export const contributedArtifactActions = (context: ArtifactActionContext, manifest: Manifest) =>
  extensions('artifactActions').flatMap(({ spec, value }) =>
    value({ ...context, manifest }).filter(action => action.id.startsWith(`${spec.id}.`)),
  );

/** The modules with something for the front page, in the order they show there. */
export const homeExtensions = (local: boolean, slot: 'overview' | 'homeBoard'): readonly InstalledModule[] =>
  installed
    .filter(({ app }) => app[slot])
    .sort(
      (a, b) =>
        (a.app.homeOrder?.[local ? 'local' : 'deployed'] ?? a.app.order) -
        (b.app.homeOrder?.[local ? 'local' : 'deployed'] ?? b.app.order),
    );

/** The address a module's section opens at, like "/examples". */
export const sectionPath = (spec: ModuleSpec) => `/${spec.section!.key}`;
/** Whether a pathname is inside the module's section: /examples and /examples/sample. */
export const inSection = (spec: ModuleSpec, pathname: string) =>
  Boolean(spec.section) && (pathname === sectionPath(spec) || pathname.startsWith(`${sectionPath(spec)}/`));
