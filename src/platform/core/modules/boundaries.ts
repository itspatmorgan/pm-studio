// Who may import platform code, and how. Platform code itself imports platform files directly. Supplied modules
// (src/platform/modules/<id>/) are moving onto the public API, holding their remaining private imports to a declared,
// shrinking allowlist (below). The team's modules (src/modules/<id>/) and systems
// (src/systems/<id>/) are written against the public API instead: src/platform/api/<entry>.ts, imported as
// #studio/<entry> through the root package.json "imports" field. That covers browser and Node files alike.
// Imports between modules go through @module/<id> and are judged by the module checks, not here.
import { SUPPLIED_MODULES_ROOT, TEAM_MODULES_ROOT, TEAM_SYSTEMS_ROOT } from '../roots.ts';

export const API_FOLDER = 'src/platform/api';
export type ApiEnvironment = 'application' | 'node' | 'runtime';
// The single inventory of public entries and their executable environments. Explicit type-only imports are
// available in every environment; system has no executable exports.
export const API_POLICY = {
  module: ['application', 'node'],
  system: [],
  systems: ['application'],
  files: ['application', 'node'],
  data: ['application'],
  ui: ['application'],
  components: ['application'],
  references: ['node'],
  preferences: ['node'],
  server: ['node'],
  lifecycle: ['application', 'node'],
  runtime: ['application', 'runtime'],
} as const satisfies Record<string, readonly ApiEnvironment[]>;
export const API_ENTRIES = Object.keys(API_POLICY) as (keyof typeof API_POLICY)[];
export const apiSpecifier = (entry: string) => `#studio/${entry}`;
export const apiEntryOf = (file: string) => API_ENTRIES.find(entry => file === `${API_FOLDER}/${entry}.ts`);
export const apiEnvironmentProblem = (entry: keyof typeof API_POLICY, environment: ApiEnvironment) =>
  (API_POLICY[entry] as readonly ApiEnvironment[]).includes(environment)
    ? null
    : `${apiSpecifier(entry)} cannot execute in ${environment}; ${API_POLICY[entry].length ? `use it in ${API_POLICY[entry].join(' or ')}` : 'use an explicit type-only import'}.`;

const TEAM_ROOTS = [TEAM_MODULES_ROOT, TEAM_SYSTEMS_ROOT];
// A file inside one of the team's module or system folders (not the root's own README).
export const isTeamCode = (file: string) =>
  TEAM_ROOTS.some(root => file.startsWith(`${root}/`) && file.slice(root.length + 1).includes('/'));

// What is wrong with `importer` (a repository path) importing `target` (the repository path it resolved to) as
// `specifier` (what the import says), or null when nothing is.
export function platformImportProblem(importer: string, target: string, specifier: string): string | null {
  if (!isTeamCode(importer) || !target.startsWith('src/platform/')) return null;
  const entry = API_ENTRIES.find(e => specifier === apiSpecifier(e));
  if (entry && target === `${API_FOLDER}/${entry}.ts`) return null;
  // A module's public library, @module/<id>, can sit in the supplied module root; the module checks judge it.
  if (specifier.startsWith('@module/')) return null;
  const kind = importer.startsWith(`${TEAM_SYSTEMS_ROOT}/`) ? 'A team system' : 'A team module';
  return `${importer} imports platform code (${target}) as "${specifier}". ${kind} imports the platform only through its public API: ${API_ENTRIES.map(apiSpecifier).join(', ')} (src/platform/context/modules.md).`;
}

// Supplied modules are moving onto the same public API (src/platform/context/modules.md#public-api). Until each one is
// there, the private platform imports it still has are declared, file by file, in private-imports.json beside this
// file, and the check holds that list as a ratchet: a new private import fails, and so does an entry that no longer
// imports what it says, so the list only ever shrinks, visibly.

// The supplied module a repository path is inside, with the path within it, or null.
export function suppliedModuleOf(file: string): { id: string; within: string } | null {
  if (!file.startsWith(`${SUPPLIED_MODULES_ROOT}/`)) return null;
  const [id, ...rest] = file.slice(SUPPLIED_MODULES_ROOT.length + 1).split('/');
  return id && rest.length ? { id, within: rest.join('/') } : null;
}

// Whether `importer`, a supplied module's file, reaches private platform code by importing `target` (the repository
// path it resolved to) as `specifier`: anything under src/platform/ outside the module's own folder, except a public
// entry imported as #studio/<entry> and another module's public library, @module/<id>.
export function isPrivatePlatformImport(importer: string, target: string, specifier: string): boolean {
  const owner = suppliedModuleOf(importer);
  if (!owner || !target.startsWith('src/platform/')) return false;
  if (target.startsWith(`${SUPPLIED_MODULES_ROOT}/${owner.id}/`)) return false;
  if (specifier.startsWith('@module/')) return false;
  const entry = API_ENTRIES.find(e => specifier === apiSpecifier(e));
  return !(entry && target === `${API_FOLDER}/${entry}.ts`);
}

// module id → file within the module → the private platform paths it imports, sorted.
export type PrivateImports = Record<string, Record<string, string[]>>;

// What breaks the ratchet: imports found that the allowlist doesn't hold, and allowlist entries no longer found.
export function privateImportProblems(found: PrivateImports, allowed: PrivateImports, allowlist: string): string[] {
  const problems: string[] = [];
  const pairs = (list: PrivateImports) =>
    new Set(
      Object.entries(list).flatMap(([id, files]) =>
        Object.entries(files).flatMap(([file, targets]) => targets.map(t => `${id}\u0000${file}\u0000${t}`)),
      ),
    );
  const have = pairs(found);
  const may = pairs(allowed);
  for (const pair of have) {
    if (may.has(pair)) continue;
    const [id, file, target] = pair.split('\u0000');
    problems.push(
      `${SUPPLIED_MODULES_ROOT}/${id}/${file} newly imports private platform code (${target}). Supplied modules are moving to the public API: use #studio/*, or propose an addition to it (src/platform/context/modules.md#public-api). ${allowlist} only shrinks.`,
    );
  }
  for (const pair of may) {
    if (have.has(pair)) continue;
    const [id, file, target] = pair.split('\u0000');
    problems.push(
      `${SUPPLIED_MODULES_ROOT}/${id}/${file} no longer imports ${target}: remove that entry from ${allowlist} so the list shrinks with it.`,
    );
  }
  return problems;
}
