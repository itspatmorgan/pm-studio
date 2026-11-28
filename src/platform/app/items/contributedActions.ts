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
