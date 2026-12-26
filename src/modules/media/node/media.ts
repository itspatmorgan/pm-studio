// Hosted media: any file in a folder named `hosted-media/` lives in the studio's bucket, not in Git. The file stays at its
// real path, so code imports it as usual (`import demo from './hosted-media/demo.mp4'`). The folder keeps its own
// .gitignore, so Git holds only its manifest, media.json, which names each file by its SHA-256 hash. `push` uploads what a
// manifest doesn't have yet; `pull` downloads what's missing here. Both go through the media gateway (gateway/worker.js)
// with the GitHub access this machine already has, so nobody handles bucket keys.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const FOLDER = 'hosted-media';
export const MANIFEST = 'media.json';
const ROOTS = ['src', 'public'];
const SKIP = new Set(['node_modules', '.git', 'dist', '.trash']);
// Written into every manifest, so whoever opens the folder (on GitHub, where only this file shows) knows what it is.
const ABOUT =
  "The files in this folder are kept in the studio's media bucket, not in Git, and are downloaded on pnpm dev or pnpm build. See src/modules/media/README.md.";
// Each hosted-media/ folder ignores its own files, so the rule lives with the content rather than in the studio's .gitignore.
const GITIGNORE = `# Kept in the studio's media bucket, not in Git (src/modules/media). Only this file and media.json are committed.\n*\n!.gitignore\n!${MANIFEST}\n`;

export type Entry = {
  sha256: string;
  size: number;
  /** Its address on the public shelf, once released (`pnpm media release`). A changed file loses it until released again. */
  released?: string;
  /** The published site reads it from the bucket as it plays (`pnpm media stream`), so a build neither downloads nor carries it. */
  streamed?: true;
};
export type Manifest = { about?: string; files: Record<string, Entry> };
export type State = 'uploaded' | 'in the cloud' | 'not uploaded' | 'missing here' | 'changed here';
export type Row = { file: string; state: State; size: number };

// The studio's media settings, declared in the module's config.json and written out in full (see README.md).
export type Config = {
  gateway: string;
  repo: string;
  bucket: string;
  worker: string;
  visibility: 'private' | 'public';
  /** The repository's default branch: only the cleanup workflow run from it may delete from the bucket. */
  branch: string;
  /** How long a stored file outlives the last commit that uses it, so a revert or an older preview still renders. */
  keepDays: number;
  /** The public shelf: a bucket anyone reads, at its own domain, for files released to a public site. Both "" for none. */
  shelf: { bucket: string; url: string };
};
export const CONFIG_FILE = fileURLToPath(new URL('../config.json', import.meta.url));

export function readConfig(file = CONFIG_FILE): Config {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as Config;
}

/** What's wrong with the config, as sentences; empty when it's whole. `gateway` is empty until setup runs. */
export function configProblems(config: Partial<Config>): string[] {
  const problems: string[] = [];
  for (const key of ['gateway', 'repo', 'bucket', 'worker', 'visibility', 'branch'] as const)
    if (typeof config[key] !== 'string') problems.push(`config.json needs "${key}" (a string).`);
  if (!Number.isInteger(config.keepDays) || (config.keepDays as number) < 1)
    problems.push('config.json needs "keepDays" (a whole number of days, at least 1).');
  if (config.repo && !/^[\w.-]+\/[\w.-]+$/.test(config.repo)) problems.push('config.json "repo" should be owner/name.');
  if (config.visibility && !['private', 'public'].includes(config.visibility))
    problems.push('config.json "visibility" should be "private" or "public".');
  if (config.gateway && !/^https:\/\/[^/]+$/.test(config.gateway.replace(/\/+$/, '')))
    problems.push('config.json "gateway" should be the gateway\'s https:// address, or "" until `pnpm media setup` runs.');
  const shelf = config.shelf;
  if (typeof shelf?.bucket !== 'string' || typeof shelf?.url !== 'string')
    problems.push('config.json needs "shelf": { "bucket", "url" } (strings; both "" for no public shelf).');
  else if (!!shelf.bucket !== !!shelf.url || (shelf.url && !/^https:\/\/[^/]+$/.test(shelf.url)))
    problems.push('config.json "shelf" needs both a bucket and its https:// address (no path), or neither.');
  return problems;
}

/** The gateway's address, or an error saying how to get one. */
export function gatewayOf(config: Config): string {
  if (!config.gateway) throw new Error('No media gateway yet: run `pnpm media setup`.');
  return config.gateway.replace(/\/+$/, '');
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

/** The hosted-media/ folder a file sits in, if it's a hosted file (not the folder's own manifest or .gitignore). */
export function hostedFolderOf(file: string): string | undefined {
  const parts = file.split(path.sep);
  const at = parts.lastIndexOf(FOLDER);
  if (at < 0 || at === parts.length - 1) return undefined;
  if (at === parts.length - 2 && [MANIFEST, '.gitignore'].includes(parts.at(-1)!)) return undefined;
  return parts.slice(0, at + 1).join(path.sep);
}

/** Gives a hosted-media/ folder its .gitignore, so its files stay out of Git even before they're uploaded. */
export function ensureIgnored(folder: string) {
  const file = path.join(folder, '.gitignore');
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== GITIGNORE) fs.writeFileSync(file, GITIGNORE);
}

/** The manifest entry of a hosted file, by its full path, whether or not the file is here. */
export function entryOf(file: string): Entry | undefined {
  const folder = hostedFolderOf(file);
  return folder === undefined ? undefined : readManifest(folder).files[path.relative(folder, file).split(path.sep).join('/')];
}

export function readManifest(folder: string): Manifest {
  const file = path.join(folder, MANIFEST);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Manifest) : { files: {} };
}

// The next manifest is written here, then renamed into place. Only one process can create it, so it's also the lock.
const LOCK = `.${MANIFEST}.lock`;
// A lock is held for milliseconds, so one this old was left by a process that stopped while holding it.
const STALE_LOCK_MS = 5000;

/** Changes a folder's manifest as it stands on disk now, so another process (the dev server, `pnpm media push`) keeps its
 * entries. `change` edits the entries it's given and returns whether to save them. It runs with the manifest locked, so
 * do slow work, such as uploading, before calling this. */
export function updateManifest(folder: string, change: (files: Manifest['files']) => boolean): boolean {
  const lock = path.join(folder, LOCK);
  const fd = openLock(lock);
  let saved = false;
  try {
    const { files } = readManifest(folder);
    if (!change(files)) return false;
    const sorted = Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)));
    fs.writeFileSync(fd, `${JSON.stringify({ about: ABOUT, files: sorted }, null, 2)}\n`);
    fs.renameSync(lock, path.join(folder, MANIFEST));
    saved = true;
  } finally {
    fs.closeSync(fd);
    // Once renamed, a lock by this name is another process's.
    if (!saved) fs.rmSync(lock, { force: true });
  }
  ensureIgnored(folder);
  return true;
}

function openLock(lock: string): number {
  for (;;) {
    try {
      return fs.openSync(lock, 'wx');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
    const held = fs.statSync(lock, { throwIfNoEntry: false });
    if (held && Date.now() - held.mtimeMs > STALE_LOCK_MS) fs.rmSync(lock, { force: true });
    else Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
  }
}

function localFiles(folder: string, dir = folder): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return localFiles(folder, full);
    const rel = path.relative(folder, full).split(path.sep).join('/');
    return rel === MANIFEST || entry.name.startsWith('.') ? [] : [rel];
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
      else if (here === undefined && entry.streamed) rows.push({ file, state: 'in the cloud', size: entry.size });
      else if (here === undefined) rows.push({ file, state: 'missing here', size: entry.size });
      else if (here !== entry.size || (await hashFile(full)) !== entry.sha256)
        rows.push({ file, state: 'changed here', size: here });
      else rows.push({ file, state: 'uploaded', size: entry.size });
    }
  }
  return rows;
}

// Hashes already worked out, by path, kept while a file's size and modification time stay the same, so asking how files
// stand again (as the app does after every upload) reads only what changed.
const hashes = new Map<string, { size: number; mtime: number; sha256: string }>();
async function cachedHash(file: string, size: number, mtime: number) {
  const known = hashes.get(file);
  if (known?.size === size && known.mtime === mtime) return known.sha256;
  const sha256 = await hashFile(file);
  hashes.set(file, { size, mtime, sha256 });
  return sha256;
}

/** How each of these files (repository paths) stands, for the ones in a hosted-media/ folder; the rest are left out. */
export async function fileStates(root: string, files: readonly string[]): Promise<Record<string, State>> {
  const states: Record<string, State> = {};
  for (const file of files) {
    const full = path.resolve(root, file);
    const folder = hostedFolderOf(full);
    if (!folder || !full.startsWith(root + path.sep)) continue;
    const entry = readManifest(folder).files[path.relative(folder, full).split(path.sep).join('/')];
    const here = fs.existsSync(full) ? fs.statSync(full) : undefined;
    if (!entry) states[file] = 'not uploaded';
    else if (!here) states[file] = entry.streamed ? 'in the cloud' : 'missing here';
    else if (here.size !== entry.size || (await cachedHash(full, here.size, here.mtimeMs)) !== entry.sha256) states[file] = 'changed here';
    else states[file] = 'uploaded';
  }
  return states;
}

type Options = { gateway: string; log?: (message: string) => void };

/** Uploads hosted files the manifests don't match yet, and records them. Only `only` when given (absolute paths). */
export async function push(root: string, { gateway, log = console.log }: Options, only?: string[]) {
  let sent = 0;
  for (const folder of hostedFolders(root)) {
    ensureIgnored(folder);
    for (const name of localFiles(folder)) {
      const full = path.join(folder, name);
      if (only && !only.includes(full)) continue;
      const { size, mtimeMs } = fs.statSync(full);
      const sha256 = await hashFile(full);
      const known = readManifest(folder).files[name];
      if (known?.sha256 === sha256 && known.size === size) continue;
      const url = `${gateway}/files/${sha256}`;
      const head = await fetch(url, { method: 'HEAD', headers: await authorization(gateway) });
      if (head.status === 404) {
        const res = await fetch(url, {
          method: 'PUT',
          headers: { ...(await authorization(gateway)), 'content-length': String(size) },
          body: Readable.toWeb(fs.createReadStream(full)) as ReadableStream,
          duplex: 'half',
        } as RequestInit);
        if (!res.ok) throw new Error(`Uploading ${path.relative(root, full)} failed: ${res.status} ${await res.text()}`);
        sent++;
      } else if (!head.ok) {
        throw new Error(`The media gateway refused ${path.relative(root, full)}: ${head.status}. ${accessHint(head.status)}`);
      }
      // Recorded as each upload finishes, unless the file was deleted or saved again meanwhile: what was sent is old then.
      const recorded = updateManifest(folder, files => {
        const now = fs.statSync(full, { throwIfNoEntry: false });
        if (now?.size !== size || now.mtimeMs !== mtimeMs) return false;
        files[name] = { sha256, size, ...(files[name]?.streamed && { streamed: true }) };
        return true;
      });
      if (recorded) log(`media: hosted ${path.relative(root, full)} (${megabytes(size)})`);
      else log(`media: ${path.relative(root, full)} changed while it was uploading, so it wasn't recorded`);
    }
  }
  return sent;
}

// How many files are fetched or sent at once.
const AT_ONCE = 16;
export async function eachAtOnce<T>(items: T[], run: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, queue.length) }, async () => {
    while (queue.length) await run(queue.shift()!);
  }));
}

/** Downloads hosted files that are missing here or differ from their manifest. A streamed one that isn't here is left in the
 * bucket, since a build needs only its address, unless `all` is asked for or `only` names it (absolute paths). */
export async function pull(root: string, { gateway, log = console.log, all = false }: Options & { all?: boolean }, only?: string[]) {
  const missing: { folder: string; name: string; entry: Entry }[] = [];
  for (const folder of hostedFolders(root)) {
    for (const [name, entry] of Object.entries(readManifest(folder).files)) {
      const full = path.join(folder, name);
      if (only ? !only.includes(full) : !all && entry.streamed && !fs.existsSync(full)) continue;
      if (fs.existsSync(full) && fs.statSync(full).size === entry.size && (await hashFile(full)) === entry.sha256) continue;
      missing.push({ folder, name, entry });
    }
  }
  if (!missing.length) return 0;
  await eachAtOnce(missing, async ({ folder, name, entry }) => {
    const full = path.join(folder, name);
    const res = await fetch(`${gateway}/files/${entry.sha256}`, { headers: await authorization(gateway) });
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
  });
  return missing.length;
}

/** Drops a file's manifest entry once it's deleted here. Its stored copy goes once nothing reaches it (cleanup.ts). */
export function forget(file: string) {
  const folder = hostedFolderOf(file);
  if (!folder || fs.existsSync(file)) return false;
  const name = path.relative(folder, file).split(path.sep).join('/');
  // Asked before locking: the dev server calls this for every deletion in the folder, the lock's own included.
  if (!readManifest(folder).files[name]) return false;
  return updateManifest(folder, files => !fs.existsSync(file) && delete files[name]);
}

// The credential this machine already has, so readers take no step: a GitHub Actions OIDC token in CI, a token in the
// environment (Codespaces, cloud agents), then the GitHub CLI, then git's own credential helper.
//
// Asked for with each request, not once for many: a GitHub Actions token is good for only a few minutes, and a job can
// spend longer than that between one request and the next. It's looked up once and shared until it's about to run out.
type Credential = { token?: string; /** When it stops working, in milliseconds. */ until: number };
const credentials = new Map<string, Promise<Credential>>();
// Replaced this long before it runs out, so none does on its way to the gateway.
const RENEW_MS = 60_000;
export async function authorization(gateway: string): Promise<Record<string, string>> {
  const held = credentials.get(gateway);
  // Requests made at once share one new credential: only the first to find it running out replaces it.
  if ((!held || (await held).until - RENEW_MS < Date.now()) && credentials.get(gateway) === held) {
    const found = findCredential(gateway);
    credentials.set(gateway, found);
    // One that couldn't be asked for is asked for again next time.
    found.catch(() => credentials.get(gateway) === found && credentials.delete(gateway));
  }
  const { token } = await credentials.get(gateway)!;
  return token ? { authorization: `Bearer ${token}` } : {};
}

async function findCredential(gateway: string): Promise<Credential> {
  const actions = await actionsToken(gateway);
  if (actions) return { token: actions, until: expiryOf(actions) };
  return { token: findToken(), until: Infinity };
}

async function actionsToken(gateway: string): Promise<string | undefined> {
  const { ACTIONS_ID_TOKEN_REQUEST_URL: oidcUrl, ACTIONS_ID_TOKEN_REQUEST_TOKEN: oidcToken } = process.env;
  if (oidcUrl && oidcToken) {
    const res = await fetch(`${oidcUrl}&audience=${encodeURIComponent(new URL(gateway).origin)}`, {
      headers: { authorization: `Bearer ${oidcToken}` },
    });
    if (res.ok) return ((await res.json()) as { value: string }).value;
  }
  return undefined;
}

// When a GitHub Actions token says it expires (its `exp`, in seconds).
const expiryOf = (token: string) =>
  (JSON.parse(Buffer.from(token.split('.')[1]!, 'base64url').toString()) as { exp: number }).exp * 1000;

function findToken(): string | undefined {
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
