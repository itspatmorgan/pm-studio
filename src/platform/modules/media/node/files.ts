// A prototype's hosted files, as its Media page shows them: where each is, what it was made from (as the module that made it
// says, ModuleBuild.madeFrom) and what uses it.
import fs from 'node:fs';
import path from 'node:path';
import type { MadeFile, ModuleBuild, RouteContent } from '#studio/module';
import { moduleBuilds } from '../../../node/lib/module-builds.js';
import { hostedFolders, MANIFEST, readManifest } from './media.ts';
import { usesOf, type Use } from './where.ts';

export type HostedFile = {
  /** Its path in the prototype. */
  path: string;
  size: number;
  /** Whether this computer has it. */
  here: boolean;
  /** Whether the cloud has one by this name. */
  stored: boolean;
  /** What it was made from, when a module made it. */
  made?: Omit<MadeFile, 'file'>;
  uses: Use[];
};

const slashes = (at: string) => at.split(path.sep).join('/');
const builds = () => (moduleBuilds() as [string, ModuleBuild][]).map(([, build]) => build);

/** Every hosted file of a prototype's (its folder in the repository): the ones listed, and the ones here that aren't yet. */
export function filesIn(root: string, prototype: string): Pick<HostedFile, 'path' | 'size' | 'here' | 'stored'>[] {
  const dir = path.join(root, prototype);
  return hostedFolders(root)
    .filter(folder => folder.startsWith(dir + path.sep))
    .flatMap(folder => {
      const at = slashes(path.relative(dir, folder));
      const files = new Map(
        Object.entries(readManifest(folder).files).map(([name, { size, local }]) => [
          name,
          { path: `${at}/${name}`, size, here: false, stored: !local },
        ]),
      );
      for (const entry of fs.readdirSync(folder, { recursive: true, withFileTypes: true })) {
        const full = path.join(entry.parentPath, entry.name);
        const name = slashes(path.relative(folder, full));
        if (!entry.isFile() || entry.name.startsWith('.') || name === MANIFEST) continue;
        files.set(name, {
          path: `${at}/${name}`,
          size: fs.statSync(full).size,
          here: true,
          stored: files.get(name)?.stored ?? false,
        });
      }
      return [...files.values()];
    });
}

export function described(root: string, prototype: string): HostedFile[] {
  const files = filesIn(root, prototype);
  const made = new Map(
    builds()
      .flatMap(build => build.madeFrom?.({ root, prototype }) ?? [])
      .map(({ file, ...rest }) => [file, rest]),
  );
  const at = (file: string) => path.join(root, prototype, file);
  const uses = usesOf(
    root,
    files.map(file => at(file.path)),
  );
  return files.map(file => {
    const from = made.get(`${prototype}/${file.path}`);
    return { ...file, ...(from && { made: from }), uses: uses.get(at(file.path)) ?? [] };
  });
}

/** Tells the modules that made files which are gone. */
export function forgetMade(files: RouteContent, removed: readonly string[]) {
  for (const build of builds()) build.unmade?.({ files, removed });
}
