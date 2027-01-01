// Who may change what. A prototype is its owner's (canOwn) and the Admins'; shared source needs resource authority
// through canPerform. Local identity is workflow policy, not filesystem authentication. Runtime import boundaries are
// independent.
export { studioRole } from './config.ts';
import { systemRegistered } from './config.ts';
import { MODULE_ROOTS, isSectionKey, systemIdOfPath } from './roots.ts';

// Whether a prototype under `key` is `me`'s own (a contributor key, or null when nobody is set up). Shared files, under a
// section's key, are nobody's.
export const canOwn = (key: string, me: string | null) => !isSectionKey(key) && me !== null && key === me;

// The sentence for why you can't change a prototype, when you can't.
export const whyNot = (me: string | null) =>
  me
    ? 'This prototype belongs to someone else. You can change only your own.'
    : "You're not set up as a contributor yet. Ask your agent to add you.";

import { studioRole as roleOf, type StudioConfig } from './config.ts';

export type Resource =
  | { kind: 'prototype'; owner: string }
  | { kind: 'system'; id: string; role: 'platform' | 'prototype'; status: 'active' | 'archived' }
  | { kind: 'platform' | 'module' };
export type ResourceAction = 'read' | 'edit' | 'rename' | 'manage';

// Runtime import boundaries remain separate from human write authority.
export function canPerform(
  config: Partial<StudioConfig>,
  actor: string | null,
  contributors: readonly string[],
  resource: Resource,
  action: ResourceAction,
): boolean {
  if (action === 'read') return true;
  const role = roleOf(config, actor, contributors);
  if (!role) return false;
  if (resource.kind === 'prototype') return role === 'admin' || resource.owner === actor;
  if (resource.kind !== 'system') return role === 'admin';
  // The platform system is always part of the studio; any other must be registered in `systems`.
  if (!systemRegistered(config, resource.id, resource.role)) return false;
  if (resource.role === 'platform') return role === 'admin' && action === 'edit';
  if (action === 'manage') return role === 'admin';
  if (resource.status !== 'active') return false;
  return role === 'admin' || Boolean(actor && config.systemMaintainers?.[resource.id]?.includes(actor));
}

export function pathResource(
  file: string,
  systems: Record<string, { role: 'platform' | 'prototype'; status: 'active' | 'archived' }>,
): Resource {
  const parts = file.replace(/^\/?src\//, '').split('/');
  if (parts[0] === 'prototypes' && parts[1]) return { kind: 'prototype', owner: parts[1] };
  const system = systemIdOfPath(file);
  if (system && systems[system]) return { kind: 'system', id: system, ...systems[system] };
  // Module code is a module's, in the supplied root (src/platform/modules) as in the team's, though the supplied one is under src/platform.
  const path = parts.join('/');
  const inModuleRoot = MODULE_ROOTS.some(root => {
    const base = root.replace(/^src\//, '');
    return path === base || path.startsWith(`${base}/`);
  });
  return { kind: inModuleRoot ? 'module' : 'platform' };
}

// Availability and identity changes must go through managed lifecycle operations.
export const sameSystemIdentity = (before: Record<string, unknown>, after: Record<string, unknown>) =>
  ['studioId', 'role', 'status', 'label'].every(key => before[key] === after[key]);
