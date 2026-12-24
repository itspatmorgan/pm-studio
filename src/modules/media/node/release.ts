// The public shelf: files released for a public site, in a bucket anyone reads at its own domain (config.json `shelf`). The
// studio's bucket stays private and cleans itself; the shelf never deletes, and names each file by its SHA-256 hash, so an
// address always serves the same bytes and can be cached for good. Releasing copies a hosted file there and records its
// address beside its entry in the folder's media.json, where a site that installs the folder's package reads it.
// Uploads use this machine's Cloudflare sign-in (wrangler), as `pnpm media setup` does: releasing is an Admin's act.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { FOLDER, hashFile, hostedFolders, readManifest, updateManifest, type Config } from './media.ts';

const TYPES: Record<string, string> = {
  '.aac': 'audio/aac',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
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

/** The hosted files at or under `target` (a file, or any folder holding hosted-media/ folders), by folder. */
export function hostedUnder(root: string, target: string) {
  const at = path.resolve(root, target);
  const found: { folder: string; name: string }[] = [];
  for (const folder of hostedFolders(root)) {
    const inside = (f: string) => f === at || f.startsWith(at + path.sep);
    for (const name of Object.keys(readManifest(folder).files))
      if (inside(path.join(folder, name)) || inside(folder)) found.push({ folder, name });
  }
  return found;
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
 * shelf (by hash) is only recorded. With `serve`, the studio's own site uses the address too. Files must be here and match their manifest: run `pnpm media pull` first. */
export async function release(
  root: string,
  target: string,
  shelf: Config['shelf'],
  { upload = wrangler, exists = onShelf, serve = false, log = console.log }: { upload?: Upload; exists?: (url: string) => Promise<boolean>; serve?: boolean; log?: (s: string) => void } = {},
) {
  if (!shelf.bucket) throw new Error('No public shelf: set "shelf" in src/modules/media/config.json.');
  const files = hostedUnder(root, target);
  if (!files.length) throw new Error(`No hosted files at ${target}. Release files kept in a ${FOLDER}/ folder.`);
  let sent = 0;
  for (const { folder, name } of files) {
    const full = path.join(folder, name);
    const entry = readManifest(folder).files[name];
    const shown = path.relative(root, full);
    if (!fs.existsSync(full) || (await hashFile(full)) !== entry.sha256)
      throw new Error(`${shown} isn't here as recorded: run pnpm media pull (or push, if you changed it).`);
    const key = shelfKey(name, entry.sha256);
    const url = `${shelf.url}/${key}`;
    if (entry.released === url && (!serve || entry.from === 'shelf')) continue;
    if (entry.released !== url && !(await exists(url))) {
      upload(shelf.bucket, key, full, TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream');
      sent++;
    }
    updateManifest(folder, all => {
      if (all[name]?.sha256 !== entry.sha256) return false;
      all[name] = { ...all[name], released: url, ...(serve && { from: 'shelf' as const }) };
      return true;
    });
    log(`media: released ${shown} at ${url}`);
  }
  return sent;
}

async function onShelf(url: string) {
  const res = await fetch(url, { method: 'HEAD' });
  return res.ok;
}
