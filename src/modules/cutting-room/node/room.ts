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

/** The studio's prototypes: each one's name, folder, and the permanent ID a rename doesn't change. */
export function prototypes(root: string) {
  const base = path.join(root, 'src/prototypes');
  return folders(base).flatMap(key =>
    folders(path.join(base, key)).flatMap(name => {
      const dir = path.join(base, key, name);
      const meta = path.join(dir, 'meta.json');
      if (!fs.existsSync(meta)) return [];
      return [{ name, dir, id: (JSON.parse(fs.readFileSync(meta, 'utf8')) as { studioId?: string }).studioId }];
    }),
  );
}

/** The names a project can have: the studio's prototypes, and what the cutting room already holds. */
export const projects = (root: string, room: string) =>
  [...new Set([...prototypes(root).map(({ name }) => name), ...folders(room)])].sort();

// Which prototype a project's folder is for, by permanent ID, so its experiments follow it when it's renamed.
const FOR = '.prototype';

/** Renames the folders of prototypes that were renamed, and marks each project's folder with its prototype. */
export function follow(root: string, room: string) {
  const held = new Map(
    folders(room).flatMap(name => {
      const mark = path.join(room, name, FOR);
      return fs.existsSync(mark) ? [[fs.readFileSync(mark, 'utf8').trim(), name] as const] : [];
    }),
  );
  for (const { name, id } of prototypes(root)) {
    if (!id) continue;
    const at = path.join(room, name);
    const was = held.get(id);
    if (was && was !== name && !fs.existsSync(at)) fs.renameSync(path.join(room, was), at);
    else if (!was && fs.existsSync(at) && !fs.existsSync(path.join(at, FOR))) fs.writeFileSync(path.join(at, FOR), `${id}\n`);
  }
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

const ABOUT = `# Cutting room

Heavy experiments for the studio beside this folder: sound, film, images, and the versions nobody chose. Each project has a folder,
and each experiment in it says in its README what it tried. The studio's \`src/modules/cutting-room/README.md\` has the rules.

Only this computer has these files. Originals that can't be made again belong somewhere with a copy.
`;

/** The cutting room itself, with a note for whoever opens it without the studio. */
function ready(room: string) {
  fs.mkdirSync(room, { recursive: true });
  const about = path.join(room, 'README.md');
  if (!fs.existsSync(about)) fs.writeFileSync(about, ABOUT);
}

/** A folder other tools of the studio write to, such as a film's cuts, made if it isn't there. */
export function where(room: string, place: string) {
  if (!/^[a-z0-9][\w-]*(\/[a-z0-9][\w-]*)*$/i.test(place)) throw new Error(`"${place}" isn't a place in the cutting room, such as films/launch.`);
  ready(room);
  const dir = path.join(room, place);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const readme = (title: string, project: string, date: string) => `# ${title}

${project}, started ${date}.

- **Trying:**
- **Made with:** (tools, models, prompts and cost)
- **Learned:**
`;

/** Makes an experiment's folder with its README, and moves \`from\` into it when given. */
export function open(room: string, project: string, title: string, date: string, from?: string) {
  const name = slug(title);
  if (!name) throw new Error('Give the experiment a name with letters or numbers in it.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('A date is written 2026-01-31.');
  const folder = path.join(room, project, `${date}-${name}`);
  if (fs.existsSync(folder)) throw new Error(`There is already an experiment at ${folder}`);
  ready(room);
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

const MAX = 100_000_000;
// What browsers can't play or draw, or only at many times the size it needs.
const MASTERS: Record<string, string> = { '.wav': '.mp3 or .m4a', '.aif': '.mp3 or .m4a', '.aiff': '.mp3 or .m4a', '.flac': '.mp3 or .m4a', '.mov': '.mp4', '.mkv': '.mp4', '.avi': '.mp4', '.tif': '.webp', '.tiff': '.webp', '.psd': '.webp', '.heic': '.webp' };

/** The hosted-media folder a person means: a prototype's, by name, or any in the studio by its path. */
function hosted(root: string, to: string) {
  const full = path.resolve(root, to);
  if (full.startsWith(root + path.sep) && path.relative(root, full).split(path.sep).includes('hosted-media')) return full;
  const all = prototypes(root);
  const { name, near } = projectNamed(to, [...new Set(all.map(each => each.name))]);
  if (!name) throw new Error(near.length ? `"${to}" could be ${near.join(', ')}.` : `"${to}" isn't a prototype, or a hosted-media/ folder in the studio.`);
  return path.join(all.find(each => each.name === name)!.dir, 'hosted-media');
}

/** Copies a chosen piece into the studio's hosted media, and writes in its experiment's README where it went. */
export function promote(root: string, room: string, piece: string, to: string, date: string, { as, replace }: { as?: string; replace?: boolean } = {}) {
  const inside = (file: string) => file.startsWith(room + path.sep);
  const from = [path.resolve(piece), path.resolve(room, piece)].find(file => inside(file) && fs.existsSync(file));
  if (!from) throw new Error(`"${piece}" isn't in the cutting room.`);
  if (!fs.statSync(from).isFile()) throw new Error('Promote one file at a time.');
  if (fs.statSync(from).size > MAX) throw new Error(`It's ${megabytes(fs.statSync(from).size)}, and hosted media takes 100 MB. Make a smaller copy for the page.`);
  const name = as ?? path.basename(from);
  if (path.basename(name) !== name || name.startsWith('.')) throw new Error('--as is a file name.');
  if (path.extname(name).toLowerCase() !== path.extname(from).toLowerCase()) throw new Error('--as keeps the kind of file. Convert it in the cutting room first.');
  const target = path.join(hosted(root, to), name);
  const same = fs.existsSync(target) && fs.readFileSync(target).equals(fs.readFileSync(from));
  if (fs.existsSync(target) && !same && !replace) throw new Error(`${path.relative(root, target)} is there already, and different. Name this one with --as, or --replace it.`);
  if (!same) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(from, target);
  }

  const parts = path.relative(room, from).split(path.sep);
  const experiment = path.join(room, ...parts.slice(0, Math.min(2, parts.length - 1)));
  const notes = path.join(experiment, 'README.md');
  const said = fs.existsSync(notes) ? fs.readFileSync(notes, 'utf8') : `# ${path.basename(experiment)}\n`;
  const line = `- \`${path.relative(experiment, from)}\` → \`${path.relative(root, target)}\``;
  if (!said.includes(line)) {
    const start = said.includes('\n## Promoted\n') ? '' : '\n## Promoted\n\n';
    fs.writeFileSync(notes, `${said.trimEnd()}\n${start}${line}, ${date}\n`);
  }
  const better = MASTERS[path.extname(name).toLowerCase()];
  return { target, better };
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
