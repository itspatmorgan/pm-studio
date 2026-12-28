// The public shelf: files released for a public site, in a bucket anyone reads at its own domain (config.json). The
// studio's bucket stays private and cleans itself; the shelf never deletes, and names each file by its SHA-256 hash, so an
// address always serves the same bytes and can be cached for good. Releasing copies a hosted file there and records its
// address beside its entry in the folder's media.json, where a site that installs the folder's package reads it.
//   node src/modules/shelf/node/release.ts <path>     a hosted file, or a folder with some in it
// Uploads use this machine's Cloudflare sign-in (wrangler): releasing is an Admin's act.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export type Shelf = { bucket: string; url: string };
type Manifest = { about?: string; files: Record<string, { sha256: string; size: number; released?: string }> };

// Media's own files (src/platform/modules/media/README.md).
const FOLDER = 'hosted-media';
const MANIFEST = 'media.json';
const readManifest = (folder: string) => JSON.parse(fs.readFileSync(path.join(folder, MANIFEST), 'utf8')) as Manifest;
const hashFile = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/** The hosted files at or under a path, by their manifests. */
function hostedUnder(root: string, target: string) {
  const at = path.resolve(root, target);
  const inside = (file: string) => file === at || file.startsWith(at + path.sep);
  return fs
    .globSync(`{src,public}/**/${FOLDER}/${MANIFEST}`, { cwd: root, exclude: file => String(file).includes('node_modules') })
    .map(file => path.join(root, path.dirname(file)))
    .flatMap(folder => Object.keys(readManifest(folder).files).map(name => ({ folder, name })))
    .filter(({ folder, name }) => inside(path.join(folder, name)));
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

/** Releases every hosted file under `target` to the shelf; returns how many were newly released. A file already on the
 * shelf (by hash) is only recorded. Files must be here and match their manifest: run `pnpm media pull` first. */
export async function release(
  root: string,
  target: string,
  shelf: Shelf,
  { upload = wrangler, exists = onShelf, log = console.log }: { upload?: Upload; exists?: (url: string) => Promise<boolean>; log?: (s: string) => void } = {},
) {
  if (!shelf.bucket) throw new Error('No public shelf: set it in src/modules/shelf/config.json.');
  const files = hostedUnder(root, target);
  if (!files.length) throw new Error(`No hosted files at ${target}. Release files kept in a ${FOLDER}/ folder.`);
  let sent = 0;
  for (const { folder, name } of files) {
    const full = path.join(folder, name);
    const entry = readManifest(folder).files[name];
    const shown = path.relative(root, full);
    if (!fs.existsSync(full) || hashFile(full) !== entry.sha256)
      throw new Error(`${shown} isn't here as recorded: run pnpm media pull (or push, if you changed it).`);
    const key = shelfKey(name, entry.sha256);
    const url = `${shelf.url}/${key}`;
    if (entry.released === url) continue;
    if (!(await exists(url))) {
      upload(shelf.bucket, key, full, TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream');
      sent++;
    }
    const manifest = readManifest(folder);
    manifest.files[name] = { ...entry, released: url };
    fs.writeFileSync(path.join(folder, MANIFEST), `${JSON.stringify(manifest, null, 2)}\n`);
    log(`shelf: released ${shown} at ${url}`);
  }
  return sent;
}

async function onShelf(url: string) {
  const res = await fetch(url, { method: 'HEAD' });
  return res.ok;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const target = process.argv[2];
    if (!target) throw new Error('Name a hosted file or a folder: node src/modules/shelf/node/release.ts <path>');
    const shelf = JSON.parse(fs.readFileSync(new URL('../config.json', import.meta.url), 'utf8')) as Shelf;
    console.log(`shelf: ${await release(process.cwd(), target, shelf)} uploaded. Commit the manifests.`);
  } catch (error) {
    console.error(`shelf: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
