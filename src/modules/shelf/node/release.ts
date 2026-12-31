// The public shelf: files released for a public site, in a bucket anyone reads at its own domain (config.json). The
// studio's bucket stays private and cleans itself; the shelf never deletes, and names each file by its SHA-256 hash, so an
// address always serves the same bytes and can be cached for good.
//   pnpm shelf              writes each released file's address beside its entry in media.json. Needs no sign-in.
//   pnpm shelf --publish    copies the files whose addresses are written and not on the shelf yet. Needs Cloudflare:
//                           .github/workflows/shelf.yml does it once a change is on main.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** The bucket, its public address, and the folders whose hosted files are all released. */
export type Shelf = { bucket: string; url: string; folders: string[] };
type Manifest = { about?: string; files: Record<string, { sha256: string; size: number; released?: string }> };

// Media's own files (src/platform/modules/media/README.md).
const FOLDER = 'hosted-media';
const MANIFEST = 'media.json';
const readManifest = (folder: string) => JSON.parse(fs.readFileSync(path.join(folder, MANIFEST), 'utf8')) as Manifest;
const hashFile = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

// Where the studio saves a visual's exports, drafts among them, and what hosted files were made from. They stay private: a page shows a copy
// outside these folders.
const PRIVATE = ['exports/', 'sources/'];

/** Every hosted file the shelf releases: the ones under its folders, by their manifests, but not saved exports or sources. */
function released(root: string, shelf: Shelf) {
  return shelf.folders
    .flatMap(folder => fs.globSync(`${folder}/**/${MANIFEST}`, { cwd: root }))
    .filter(file => path.basename(path.dirname(file)) === FOLDER)
    .map(file => path.join(root, path.dirname(file)))
    .flatMap(folder => Object.entries(readManifest(folder).files).map(([name, entry]) => ({ folder, name, entry })))
    .filter(({ name }) => !PRIVATE.some(folder => name.startsWith(folder)))
    .map(({ folder, name, entry }) => {
      const full = path.join(folder, name);
      return { folder, name, entry, full, shown: path.relative(root, full), url: `${shelf.url}/${shelfKey(name, entry.sha256)}` };
    });
}

const TYPES: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

/** A file's name on the shelf: its hash, and its extension so it's served as what it is. */
export function shelfKey(name: string, sha256: string) {
  return `${sha256}${path.extname(name).toLowerCase()}`;
}

type Upload = (bucket: string, key: string, file: string, type: string) => void;

const wrangler: Upload = (bucket, key, file, type) => {
  execFileSync(
    'pnpm',
    ['exec', 'wrangler', 'r2', 'object', 'put', `${bucket}/${key}`, '--remote', '--file', file, '--content-type', type,
      '--cache-control', 'public, max-age=31536000, immutable'],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  );
};

/** Released files whose address isn't written, or is an earlier version's. */
export const unrecorded = (root: string, shelf: Shelf) =>
  released(root, shelf).filter(({ entry, url }) => entry.released !== url);

/** Writes the address of each released file in its manifest, and returns the files it wrote one for. */
export function record(root: string, shelf: Shelf) {
  const files = unrecorded(root, shelf);
  for (const { folder, name, url } of files) {
    const manifest = readManifest(folder);
    manifest.files[name] = { ...manifest.files[name], released: url };
    fs.writeFileSync(path.join(folder, MANIFEST), `${JSON.stringify(manifest, null, 2)}\n`);
  }
  return files.map(({ shown }) => shown);
}

/** Copies released files that aren't on the shelf yet, and returns them. Each must be here as its manifest says. */
export async function publish(
  root: string,
  shelf: Shelf,
  { upload = wrangler, exists = onShelf }: { upload?: Upload; exists?: (url: string) => Promise<boolean> } = {},
) {
  const behind = unrecorded(root, shelf);
  if (behind.length) throw new Error(`${behind.map(({ shown }) => shown).join(', ')} has no address yet: run pnpm shelf and commit it.`);
  const files = released(root, shelf);
  const there = await Promise.all(files.map(({ url }) => exists(url)));
  const missing = files.filter((_, i) => !there[i]);
  for (const { full, entry, shown } of missing)
    if (!fs.existsSync(full) || hashFile(full) !== entry.sha256)
      throw new Error(`${shown} isn't here as recorded: run pnpm media pull (or push, if you changed it).`);
  for (const { full, name, entry, url, shown } of missing) {
    upload(shelf.bucket, shelfKey(name, entry.sha256), full, TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream');
    if (!(await exists(url))) throw new Error(`${shown} was sent, but ${url} doesn't answer.`);
  }
  return missing.map(({ shown }) => shown);
}

async function onShelf(url: string) {
  // A 404 the network kept from before the upload would hide it, so each question is a new one.
  const res = await fetch(`${url}?at=${Date.now()}`, { method: 'HEAD' });
  if (!res.ok && res.status !== 404) throw new Error(`${url} answered ${res.status}.`);
  return res.ok;
}

export const readShelf = () => JSON.parse(fs.readFileSync(new URL('../config.json', import.meta.url), 'utf8')) as Shelf;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const [flag, ...more] = process.argv.slice(2);
    if (more.length || (flag && flag !== '--publish')) throw new Error('Usage: pnpm shelf [--publish]');
    const files = flag ? await publish(process.cwd(), readShelf()) : record(process.cwd(), readShelf());
    for (const file of files) console.log(`shelf: ${flag ? 'published' : 'wrote the address of'} ${file}`);
    if (!files.length) console.log(`shelf: every released file ${flag ? 'is on the shelf' : 'has its address'}.`);
    else if (!flag) console.log('shelf: commit media.json. They go on the shelf when the change is on main.');
  } catch (error) {
    console.error(`shelf: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
