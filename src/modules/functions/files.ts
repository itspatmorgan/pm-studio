import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Where functions are: src/prototypes/<contributor>/<prototype>/_functions/<name>.ts, at the prototype's top. A file
// there whose name starts with _ is a helper, as anywhere in a prototype.

export const FOLDER = '_functions';
const NAME = /^[a-z][a-z0-9-]*$/;

/** Whether a file is in a _functions/ folder, so it must never reach the browser. */
export const isFunctionFile = (file: string) => file.split(/[\\/]/).includes(FOLDER);

const folders = (dir: string) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter(entry => entry.isDirectory())
        .map(entry => path.join(dir, entry.name))
    : [];

export const prototypeFolders = (root: string) => folders(path.join(root, 'src/prototypes')).flatMap(folders);

const studioIdOf = (prototype: string): unknown => {
  try {
    return JSON.parse(fs.readFileSync(path.join(prototype, 'meta.json'), 'utf8')).studioId;
  } catch {
    return undefined;
  }
};

/** Writes a file inside a prototype whole, or not at all. Refuses a path that leaves the prototype through a link. */
export function writeInPrototype(prototype: string, file: string, content: string | Uint8Array) {
  const full = path.join(prototype, file);
  const folder = path.dirname(full);
  fs.mkdirSync(folder, { recursive: true });
  const linked = fs.lstatSync(full, { throwIfNoEntry: false })?.isSymbolicLink();
  if (linked || fs.realpathSync(folder) !== path.join(fs.realpathSync(prototype), path.dirname(file)))
    throw new Error(`${file} isn't inside its prototype.`);
  // Named with a dot, so nothing that watches the folder takes the half-written file for a new one.
  const temporary = path.join(folder, `.${randomUUID()}.tmp`);
  try {
    fs.writeFileSync(temporary, content, { flag: 'wx' });
    fs.renameSync(temporary, full);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

/** The file of a prototype's function, by the prototype's permanent ID and the function's name, or null. */
export function functionFile(root: string, studioId: string, name: string): string | null {
  if (!NAME.test(name)) return null;
  const prototype = prototypeFolders(root).find(dir => studioIdOf(dir) === studioId);
  const file = prototype && path.join(prototype, FOLDER, `${name}.ts`);
  return file && fs.existsSync(file) ? file : null;
}

/** Every active prototype's functions, for the published site. */
export const publishable = (root: string) =>
  prototypeFolders(root).flatMap(prototype => {
    const folder = path.join(prototype, FOLDER);
    if (!fs.existsSync(folder)) return [];
    const { studioId, status } = JSON.parse(fs.readFileSync(path.join(prototype, 'meta.json'), 'utf8'));
    if (typeof studioId !== 'string' || status === 'archived') return [];
    const functions = fs
      .readdirSync(folder)
      .filter(file => file.endsWith('.ts') && NAME.test(file.slice(0, -3)))
      .map(file => ({ name: file.slice(0, -3), file: path.join(folder, file) }));
    return [{ studioId, functions }];
  });

/** What is wrong with the functions in the studio's prototypes, each as a sentence saying what to fix. */
export function functionProblems(root: string): string[] {
  const problems: string[] = [];
  const walk = (dir: string, prototype: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      const where = path.relative(root, full);
      if (entry.name !== FOLDER) walk(full, prototype);
      else if (dir !== prototype) problems.push(`${where}/ should be at the top of its prototype.`);
      else
        for (const file of fs.readdirSync(full)) {
          if (file.startsWith('_') || file.startsWith('.')) continue;
          if (!file.endsWith('.ts') || !NAME.test(file.slice(0, -3)))
            problems.push(
              `${where}/${file} should be a .ts file named in lowercase with dashes, like tile.ts. Start a helper's name with _.`,
            );
          else if (!/export default defineFunction\(/.test(fs.readFileSync(path.join(full, file), 'utf8')))
            problems.push(`${where}/${file} should have \`export default defineFunction({ … })\`.`);
        }
    }
  };
  for (const prototype of prototypeFolders(root)) walk(prototype, prototype);
  return problems;
}
