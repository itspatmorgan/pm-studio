// The actions modules add to an item's menu (ModuleApp.useActions). The module registry (modules.ts) hands them over
// here as it starts, and the item menu (usePrototypeActions) reads them from here, so the menu, which the public UI
// exports to modules (ItemMenu), never imports the registry and the whole app with it.
import type { PrototypeInfo } from '@/platform/app/data/types';
import type { PrototypeAction } from '@/platform/app/modules';

export type ActionsHook = (proto: PrototypeInfo, can: { editable: boolean }) => PrototypeAction[];

let hooks: readonly ActionsHook[] = [];

export const setContributedActions = (next: readonly ActionsHook[]) => {
  hooks = next;
};

// In the registry's order, which never changes while the app runs, so calling them as hooks is stable.
export const contributedActions = (): readonly ActionsHook[] => hooks;

// The platform's own item actions a module's section leaves out of its items' menus (ModuleApp.sectionItem.omitActions),
// such as Show all files for a section whose items hide nothing. Keyed by the section's key.
export type ItemActionId = 'showAllFiles' | 'openInEditor' | 'copyPath';

let omitted: Readonly<Record<string, readonly ItemActionId[]>> = {};

export const setOmittedActions = (next: Readonly<Record<string, readonly ItemActionId[]>>) => {
  omitted = next;
};

// Whether an item's menu offers one of the platform's actions: every one, except those its section leaves out.
export const offersAction = (contributorKey: string, id: ItemActionId) => !omitted[contributorKey]?.includes(id);
