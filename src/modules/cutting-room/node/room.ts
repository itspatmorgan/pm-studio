// Where the cutting room is, what's in it, and what heavy work was left in the studio instead. See ../README.md.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const git = (root: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });

/** The cutting room's folder: beside the main checkout, so every worktree of the studio shares one. */
export function roomOf(root: string, env: NodeJS.ProcessEnv = process.env) {
  if (env.STUDIO_CUTTING_ROOM) return path.resolve(env.STUDIO_CUTTING_ROOM);
  const main = path.dirname(git(root, 'rev-parse', '--path-format=absolute', '--git-common-dir').trim());
  return `${main}-cutting-room`;
}

export const slug = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const folders = (dir: string) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
        .map(entry => entry.name)
    : [];

/** The names a project can have: the studio's prototypes, and what the cutting room already holds. */
export function projects(root: string, room: string) {
  const base = path.join(root, 'src/prototypes');
  const prototypes = folders(base).flatMap(key =>
    folders(path.join(base, key)).filter(id => fs.existsSync(path.join(base, key, id, 'meta.json'))),
  );
  return [...new Set([...prototypes, ...folders(room)])].sort();
}

/** The project a person means: its exact name, or the only one with those words in it. */
export function projectNamed(said: string, known: string[]) {
  const name = slug(said);
  if (known.includes(name)) return { name, near: [] };
  const near = name ? known.filter(each => each.includes(name)) : [];
  return { name: near.length === 1 ? near[0] : undefined, near };
}

/** The bytes in a file or folder. Links aren't followed, and a file that goes while this reads counts as nothing. */
export function sizeOf(full: string): number {
  const stat = fs.lstatSync(full, { throwIfNoEntry: false });
  if (!stat) return 0;
  if (!stat.isDirectory()) return stat.isFile() ? stat.size : 0;
  return fs.readdirSync(full).reduce((sum, name) => sum + sizeOf(path.join(full, name)), 0);
}

export const megabytes = (bytes: number) =>
  bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : `${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0)} MB`;

const readme = (title: string, project: string, date: string) => `# ${title}

${project}, started ${date}.

- **Trying:**
- **Made with:** (tools, models, prompts and cost)
- **Kept:** (what went into the studio, and where)
- **Learned:**
`;

/** Makes an experiment's folder with its README, and moves \`from\` into it when given. */
export function open(room: string, project: string, title: string, date: string, from?: string) {
  const name = slug(title);
  if (!name) throw new Error('Give the experiment a name with letters or numbers in it.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('A date is written 2026-01-31.');
  const folder = path.join(room, project, `${date}-${name}`);
  if (fs.existsSync(folder)) throw new Error(`There is already an experiment at ${folder}`);
  fs.mkdirSync(folder, { recursive: true });
  // A rename, so a move is all or nothing and never leaves half a copy.
  if (from) {
    try {
      fs.renameSync(from, path.join(folder, path.basename(from)));
    } catch (error) {
      fs.rmdirSync(folder);
      throw error;
    }
  }
  fs.writeFileSync(path.join(folder, 'README.md'), readme(title, project, date));
  return folder;
}

/** Whether Git holds anything at a path, which then can't be moved out as an experiment. */
export const tracked = (root: string, full: string) => git(root, 'ls-files', '--', full).trim() !== '';

// Heavy folders that belong here. Films keep their working files beside their takes (../film/README.md).
const BELONGS = /^(dist|films|\.trash|\.claude\/worktrees|public\/prototypes)(\/|$)|(^|\/)hosted-media(\/|$)/;
const CACHE = 'node_modules/.cache';
// The studio's own caches and its tools'. Anything else there was put there by hand.
const CACHES = /^(studio-.+|wrangler)$/;
export const HEAVY = 5_000_000;

/** Heavy files on this computer that Git doesn't hold and nothing in the studio keeps, by folder, largest first. */
export function strays(root: string, heavy = HEAVY) {
  const found = new Map<string, number>();
  const add = (where: string, bytes: number) => bytes && found.set(where, (found.get(where) ?? 0) + bytes);

  const visit = (rel: string) => {
    if (BELONGS.test(rel) || /(^|\/)(node_modules|\.git)$/.test(rel)) return;
    const full = path.join(root, rel);
    if (!fs.lstatSync(full, { throwIfNoEntry: false })?.isDirectory()) return add(path.dirname(rel), sizeOf(full));
    for (const name of fs.readdirSync(full)) visit(`${rel}/${name}`);
  };
  const outside = (...flags: string[]) =>
    git(root, 'ls-files', '-z', '--others', '--exclude-standard', '--directory', ...flags).split('\0').filter(Boolean);
  for (const rel of new Set([...outside(), ...outside('--ignored')])) visit(rel.replace(/\/$/, ''));

  const cache = path.join(root, CACHE);
  if (fs.existsSync(cache))
    for (const name of fs.readdirSync(cache))
      if (!CACHES.test(name)) add(`${CACHE}/${name}`, sizeOf(path.join(cache, name)));

  return [...found]
    .map(([where, bytes]) => ({ where, bytes }))
    .filter(each => each.bytes >= heavy)
    .sort((a, b) => b.bytes - a.bytes);
}

const PLAYS = /\.(mp4|m4v|mov|webm|mkv|avi|mp3|m4a|wav|aiff?|flac|ogg|aac)$/i;

/** Video and sound that Git holds or would take, whatever its size. */
export const playedFromGit = (root: string) =>
  git(root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard')
    .split('\0')
    .filter(file => PLAYS.test(file) && fs.existsSync(path.join(root, file)));
