// Hosted media: any file in a folder named `hosted-media/` lives in the bucket, not in Git. The file stays at its real path,
// so code imports it as usual (`import demo from './hosted-media/demo.mp4'`), but Git ignores it (.gitignore) and keeps only
// the folder's manifest, hosted-media/media.json, which names each file by its SHA-256 hash. `push` uploads files the manifest
// doesn't have yet; `pull` downloads files missing here. Both go through the media gateway (gateway/worker.js) with the
// GitHub access this machine already has, so nobody handles bucket keys.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { execFileSync } from 'node:child_process';

export const FOLDER = 'hosted-media';
export const MANIFEST = 'media.json';
// Written into every manifest, so whoever opens the folder (on GitHub, where only this file shows) knows what it is.
const ABOUT =
  "The files in this folder are kept in the studio's media bucket, not in Git, and are downloaded on pnpm dev or pnpm build. See src/modules/media/README.md.";
const ROOTS = ['src', 'public'];
const SKIP = new Set(['node_modules', '.git', 'dist', '.trash']);

export type Entry = { sha256: string; size: number; type: string };
export type Manifest = { about?: string; files: Record<string, Entry> };
export type State = 'uploaded' | 'not uploaded' | 'missing here' | 'changed here';
export type Row = { file: string; state: State; size: number };

export function gatewayUrl(root: string): string {
  const file = path.join(root, 'src/modules/media/config.json');
  const { gateway } = JSON.parse(fs.readFileSync(file, 'utf8')) as { gateway?: string };
  if (!gateway) throw new Error(`Set "gateway" in ${path.relative(root, file)} to the media gateway's address.`);
  return gateway.replace(/\/+$/, '');
}

/** Every hosted-media/ folder under src/ and public/. */
export function hostedFolders(root: string): string[] {
  const found: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || SKIP.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.name === FOLDER) found.push(full);
      else walk(full);
    }
  };
  for (const r of ROOTS) if (fs.existsSync(path.join(root, r))) walk(path.join(root, r));
  return found;
}

/** The hosted-media/ folder a file sits in, if it's a hosted file (not a manifest). */
export function hostedFolderOf(file: string): string | undefined {
  const parts = file.split(path.sep);
  const at = parts.lastIndexOf(FOLDER);
  if (at < 0 || at === parts.length - 1 || parts.at(-1) === MANIFEST) return undefined;
  return parts.slice(0, at + 1).join(path.sep);
}

export function readManifest(folder: string): Manifest {
  const file = path.join(folder, MANIFEST);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Manifest) : { files: {} };
}

export function writeManifest(folder: string, manifest: Manifest) {
  const files = Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(path.join(folder, MANIFEST), `${JSON.stringify({ about: ABOUT, files }, null, 2)}\n`);
}

function localFiles(folder: string, dir = folder): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return localFiles(folder, full);
    const rel = path.relative(folder, full).split(path.sep).join('/');
    return rel === MANIFEST || entry.name === '.DS_Store' || entry.name.startsWith('.media-') ? [] : [rel];
  });
}

export async function hashFile(file: string): Promise<string> {
  const hash = crypto.createHash('sha256');
  await pipeline(fs.createReadStream(file), hash);
  return hash.digest('hex');
}

/** Each hosted file, here or in a manifest, and whether the bucket and this copy agree. */
export async function status(root: string): Promise<Row[]> {
  const rows: Row[] = [];
  for (const folder of hostedFolders(root)) {
    const { files } = readManifest(folder);
    const names = new Set([...Object.keys(files), ...localFiles(folder)]);
    for (const name of [...names].sort()) {
      const full = path.join(folder, name);
      const entry = files[name];
      const here = fs.existsSync(full) ? fs.statSync(full).size : undefined;
      const file = path.relative(root, full);
      if (!entry) rows.push({ file, state: 'not uploaded', size: here ?? 0 });
      else if (here === undefined) rows.push({ file, state: 'missing here', size: entry.size });
      else if (here !== entry.size || (await hashFile(full)) !== entry.sha256)
        rows.push({ file, state: 'changed here', size: here });
      else rows.push({ file, state: 'uploaded', size: entry.size });
    }
  }
  return rows;
}

/** Uploads hosted files the manifests don't match yet, and records them. Only `only` when given (absolute paths). */
export async function push(root: string, log = console.log, only?: string[]) {
  const gateway = gatewayUrl(root);
  let sent = 0;
  for (const folder of hostedFolders(root)) {
    const manifest = readManifest(folder);
    let changed = false;
    for (const name of localFiles(folder)) {
      const full = path.join(folder, name);
      if (only && !only.includes(full)) continue;
      const { size } = fs.statSync(full);
      const sha256 = await hashFile(full);
      const known = manifest.files[name];
      if (known?.sha256 === sha256 && known.size === size) continue;
      const type = contentType(name);
      const url = `${gateway}/files/${sha256}`;
      const auth = await authorization(gateway);
      const head = await fetch(url, { method: 'HEAD', headers: auth });
      if (head.status === 404) {
        const res = await fetch(url, {
          method: 'PUT',
          headers: { ...auth, 'content-type': type, 'content-length': String(size) },
          body: Readable.toWeb(fs.createReadStream(full)) as ReadableStream,
          duplex: 'half',
        } as RequestInit);
        if (!res.ok) throw new Error(`Uploading ${path.relative(root, full)} failed: ${res.status} ${await res.text()}`);
        sent++;
      } else if (!head.ok) {
        throw new Error(`The media gateway refused ${path.relative(root, full)}: ${head.status}. ${accessHint(head.status)}`);
      }
      manifest.files[name] = { sha256, size, type };
      changed = true;
      log(`media: hosted ${path.relative(root, full)} (${megabytes(size)})`);
    }
    if (changed) writeManifest(folder, manifest);
  }
  return sent;
}

/** Downloads hosted files that are missing here or differ from their manifest. */
export async function pull(root: string, log = console.log) {
  const missing: { folder: string; name: string; entry: Entry }[] = [];
  for (const folder of hostedFolders(root)) {
    for (const [name, entry] of Object.entries(readManifest(folder).files)) {
      const full = path.join(folder, name);
      if (fs.existsSync(full) && fs.statSync(full).size === entry.size && (await hashFile(full)) === entry.sha256) continue;
      missing.push({ folder, name, entry });
    }
  }
  if (!missing.length) return 0;
  const gateway = gatewayUrl(root);
  const auth = await authorization(gateway);
  for (const { folder, name, entry } of missing) {
    const full = path.join(folder, name);
    const res = await fetch(`${gateway}/files/${entry.sha256}`, { headers: auth });
    if (!res.ok || !res.body) {
      throw new Error(`Downloading ${path.relative(root, full)} failed: ${res.status}. ${accessHint(res.status)}`);
    }
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const partial = path.join(path.dirname(full), `.media-${entry.sha256}`);
    await pipeline(Readable.fromWeb(res.body as never), fs.createWriteStream(partial));
    if ((await hashFile(partial)) !== entry.sha256) {
      fs.rmSync(partial);
      throw new Error(`${path.relative(root, full)} came back different from its manifest.`);
    }
    fs.renameSync(partial, full);
    log(`media: pulled ${path.relative(root, full)} (${megabytes(entry.size)})`);
  }
  return missing.length;
}

/** Drops a file's manifest entry once it's deleted here. Its copy stays in the bucket, so older commits still render. */
export function forget(file: string) {
  const folder = hostedFolderOf(file);
  if (!folder || fs.existsSync(file)) return false;
  const manifest = readManifest(folder);
  const name = path.relative(folder, file).split(path.sep).join('/');
  if (!manifest.files[name]) return false;
  delete manifest.files[name];
  writeManifest(folder, manifest);
  return true;
}

// The credential this machine already has, so readers take no step: a GitHub Actions OIDC token in CI, a token in the
// environment (Codespaces, cloud agents), then the GitHub CLI, then git's own credential helper.
let cached: string | undefined;
export async function authorization(gateway: string): Promise<Record<string, string>> {
  cached ??= await findToken(gateway);
  return cached ? { authorization: `Bearer ${cached}` } : {};
}

async function findToken(gateway: string): Promise<string | undefined> {
  const { ACTIONS_ID_TOKEN_REQUEST_URL: oidcUrl, ACTIONS_ID_TOKEN_REQUEST_TOKEN: oidcToken } = process.env;
  if (oidcUrl && oidcToken) {
    const res = await fetch(`${oidcUrl}&audience=${encodeURIComponent(new URL(gateway).origin)}`, {
      headers: { authorization: `Bearer ${oidcToken}` },
    });
    if (res.ok) return ((await res.json()) as { value: string }).value;
  }
  const env = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (env) return env;
  const quiet = { encoding: 'utf8' as const, stdio: ['pipe', 'pipe', 'ignore'] as ['pipe', 'pipe', 'ignore'], timeout: 10_000 };
  try {
    const gh = execFileSync('gh', ['auth', 'token'], quiet).trim();
    if (gh) return gh;
  } catch {}
  try {
    const out = execFileSync('git', ['credential', 'fill'], {
      ...quiet,
      input: 'protocol=https\nhost=github.com\n\n',
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' },
    });
    return out.match(/^password=(.+)$/m)?.[1];
  } catch {}
  return undefined;
}

function accessHint(status: number) {
  if (status === 401) return 'No GitHub credential found: sign in with `gh auth login`.';
  if (status === 403) return 'This GitHub account has no access to the repository the media belongs to.';
  return '';
}

function megabytes(size: number) {
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

const TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  pdf: 'application/pdf',
  json: 'application/json',
  zip: 'application/zip',
};

function contentType(name: string) {
  return TYPES[path.extname(name).slice(1).toLowerCase()] ?? 'application/octet-stream';
}
