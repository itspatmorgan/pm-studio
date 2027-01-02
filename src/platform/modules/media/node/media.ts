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
import { remember, wasKept } from './kept.ts';
import './network.ts';

export const FOLDER = 'hosted-media';
export const MANIFEST = 'media.json';
/** Inside a hosted folder: what its files were made from, such as a video's footage. Uploaded like the rest, and downloaded
 * only when it's asked for, since most people who open the studio never need it. */
export const SOURCES = 'sources';
const isSource = (name: string) => name.startsWith(`${SOURCES}/`);
const ROOTS = ['src', 'public'];
const SKIP = new Set(['node_modules', '.git', 'dist', '.trash']);
// Written into every manifest, so whoever opens the folder (on GitHub, where only this file shows) knows what it is.
const ABOUT =
  "The files in this folder are kept in the studio's media bucket, not in Git, and are downloaded on pnpm dev or pnpm build. See src/platform/modules/media/README.md.";
// Each hosted-media/ folder ignores its own files, so the rule lives with the content rather than in the studio's .gitignore.
const GITIGNORE = `# Kept in the studio's media bucket, not in Git (src/platform/modules/media). Only this file and media.json are committed.\n*\n!.gitignore\n!${MANIFEST}\n`;

export type Entry = {
  sha256: string;
  size: number;
  /** Only earlier work uses it (drafts.ts), so it's on the computer that made it, and not in the bucket. */
  local?: true;
};
export type Manifest = { about?: string; files: Record<string, Entry> };
export type State =
  | 'uploaded'
  | 'not uploaded'
  | 'missing here'
  /** What something was made from, which is downloaded only when it's asked for. */
  | 'on request'
  /** New work that isn't in the bucket yet. */
  | 'changed here'
  /** An older version than the manifest's, which the next pull replaces. */
  | 'out of date'
  /** From another branch, or deleted by someone else: in the bucket, and not part of this version of the studio. */
  | 'left over'
  /** Earlier work, which stays on this computer. */
  | 'only here'
  /** Earlier work, on the computer that made it. */
  | 'elsewhere';
export type Row = { file: string; state: State; size: number };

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
    const rel = nameIn(folder, full);
    return rel === MANIFEST || entry.name.startsWith('.') ? [] : [rel];
  });
}

export async function hashFile(file: string): Promise<string> {
  const hash = crypto.createHash('sha256');
  await pipeline(fs.createReadStream(file), hash);
  return hash.digest('hex');
}

/** What a hosted file is called in its folder's manifest. */
const nameIn = (folder: string, full: string) => path.relative(folder, full).split(path.sep).join('/');

const within = (full: string, places: readonly string[]) =>
  places.some(place => full === place || full.startsWith(place + path.sep));

type Kept = ReturnType<typeof wasKept>;

// Whether the bucket and this copy agree about one hosted file. `entry` is what its manifest says, if it's in it.
async function stateOf(full: string, name: string, entry: Entry | undefined, kept: Kept): Promise<State> {
  if (!fs.existsSync(full)) return entry?.local ? 'elsewhere' : isSource(name) ? 'on request' : 'missing here';
  const sha256 = await hashFile(full);
  if (!entry) return kept(full, sha256) ? 'left over' : 'not uploaded';
  if (sha256 === entry.sha256) return entry.local ? 'only here' : 'uploaded';
  return kept(full, sha256) ? 'out of date' : 'changed here';
}

/** How each of these files (repository paths) stands, for the hosted ones; the rest are left out. */
export async function fileStates(root: string, files: readonly string[]): Promise<Record<string, State>> {
  const states: Record<string, State> = {};
  const kept = wasKept(root);
  for (const file of files) {
    const full = path.resolve(root, file);
    const folder = hostedFolderOf(full);
    if (!folder || !full.startsWith(root + path.sep)) continue;
    const name = nameIn(folder, full);
    const entry = readManifest(folder).files[name];
    if (entry || fs.existsSync(full)) states[file] = await stateOf(full, name, entry, kept);
  }
  return states;
}

/** Each hosted file, here or in a manifest, and whether the bucket and this copy agree. */
export async function status(root: string): Promise<Row[]> {
  const rows: Row[] = [];
  const kept = wasKept(root);
  for (const folder of hostedFolders(root)) {
    const { files } = readManifest(folder);
    const names = new Set([...Object.keys(files), ...localFiles(folder)]);
    for (const name of [...names].sort()) {
      const full = path.join(folder, name);
      const entry = files[name];
      const state = await stateOf(full, name, entry, kept);
      const size = fs.existsSync(full) ? fs.statSync(full).size : entry!.size;
      rows.push({ file: path.relative(root, full), state, size });
    }
  }
  return rows;
}

type Options = { gateway: string; log?: (message: string) => void };
type PushOptions = Options & {
  /** Ask the gateway about every file, as when it's a new one, instead of trusting the manifests. */ all?: boolean;
  /** What only earlier work uses (drafts.ts): recorded, and not uploaded. */
  drafts?: ReadonlySet<string>;
};

/** Uploads hosted files the manifests don't match yet, and records them: new work, not what another branch left here. Only
 * `only` when given (absolute paths), whatever left it here. */
export async function push(
  root: string,
  { gateway, log = console.log, all = false, drafts }: PushOptions,
  only?: string[],
) {
  let sent = 0;
  const tooBig: string[] = [];
  const kept = wasKept(root);
  for (const folder of hostedFolders(root)) {
    ensureIgnored(folder);
    for (const name of localFiles(folder)) {
      const full = path.join(folder, name);
      if (only && !only.includes(full)) continue;
      const { size, mtimeMs } = fs.statSync(full);
      const sha256 = await hashFile(full);
      const known = readManifest(folder).files[name];
      const draft = drafts?.has(full) ?? false;
      // One that stayed here goes up once it's current again.
      const listed = known?.sha256 === sha256 && known.size === size && (draft || !known.local);
      if (!listed && !only && !known?.local && kept(full, sha256)) continue;
      if (listed && (!all || known.local)) continue;
      if (draft && !listed) {
        updateManifest(folder, files => {
          files[name] = { sha256, size, local: true };
          return true;
        });
        log(`media: ${path.relative(root, full)} stays on this computer, since only an earlier version uses it`);
        continue;
      }
      const url = `${gateway}/files/${sha256}`;
      const head = await send(url, { method: 'HEAD', headers: await authorization(gateway) });
      if (head.status === 404) {
        const res = await send(url, {
          method: 'PUT',
          headers: { ...(await authorization(gateway)), 'content-length': String(size) },
          body: Readable.toWeb(fs.createReadStream(full)) as ReadableStream,
          duplex: 'half',
        } as RequestInit).catch((e: Error) => e);
        // Cloudflare answers 413 for a file over its limit, or hangs up partway through one. The rest still go.
        if (size > CLOUDFLARE_LIMIT && (res instanceof Error || res.status === 413)) {
          tooBig.push(`${path.relative(root, full)} (${megabytes(size)})`);
          continue;
        }
        if (res instanceof Error) throw res;
        if (!res.ok)
          throw new Error(`Uploading ${path.relative(root, full)} failed: ${res.status}. ${accessHint(res.status)}`);
        sent++;
      } else if (!head.ok) {
        throw new Error(
          `The media gateway refused ${path.relative(root, full)}: ${head.status}. ${accessHint(head.status)}`,
        );
      }
      if (listed) continue;
      // Recorded as each upload finishes, unless the file was deleted or saved again meanwhile: what was sent is old then.
      const recorded = updateManifest(folder, files => {
        const now = fs.statSync(full, { throwIfNoEntry: false });
        if (now?.size !== size || now.mtimeMs !== mtimeMs) return false;
        files[name] = { sha256, size };
        return true;
      });
      if (recorded) remember(root, [{ file: full, sha256 }]);
      if (recorded) log(`media: hosted ${path.relative(root, full)} (${megabytes(size)})`);
      else log(`media: ${path.relative(root, full)} changed while it was uploading, so it wasn't recorded`);
    }
  }
  if (tooBig.length)
    throw new Error(
      `Too big to upload: ${tooBig.join(', ')}. Cloudflare takes up to 100 MB at once, so make it smaller.`,
    );
  return sent;
}

// The most a request to Cloudflare may carry on its free and Pro plans.
const CLOUDFLARE_LIMIT = 100 * 1000 * 1000;

// fetch, with a sentence in place of its "fetch failed".
export async function send(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (e) {
    const { cause } = e as { cause?: { code?: string; message?: string } };
    throw new Error(
      `${new URL(url).host} doesn’t answer (${cause?.code ?? cause?.message ?? (e as Error).message}). Check this machine’s connection, or whether its network allows that address.`,
    );
  }
}

// How many files are fetched or sent at once.
const AT_ONCE = 16;
/** Runs `run` on every item, a few at once. The first to fail stops the rest from starting. */
export async function eachAtOnce<T>(items: T[], run: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: Math.min(AT_ONCE, queue.length) }, async () => {
      while (queue.length) {
        try {
          await run(queue.shift()!);
        } catch (e) {
          queue.length = 0;
          throw e;
        }
      }
    }),
  );
}

// A download can stop partway without ever ending, and would hold up a build for good. Each has a minute, and a second more
// for every 50 KB, to arrive before it's asked for again.
const TRIES = 3;
const allowed = (size: number) => 60_000 + Math.ceil(size / 50);

/** Downloads hosted files that are missing here, or older than their manifest says. One changed here since stays as it is.
 * What others were made from (SOURCES) comes only when `only` names it: files or folders, as absolute paths. */
export async function pull(
  root: string,
  {
    gateway,
    log = console.log,
    wait = allowed,
  }: Options & { /** How long a file of this size has, in milliseconds. */ wait?: typeof allowed },
  only?: readonly string[],
) {
  const missing: { folder: string; name: string; entry: Entry }[] = [];
  const here: { file: string; sha256: string }[] = [];
  const kept = wasKept(root);
  for (const folder of hostedFolders(root)) {
    for (const [name, entry] of Object.entries(readManifest(folder).files)) {
      if (entry.local) continue;
      const full = path.join(folder, name);
      if (only && !within(full, only)) continue;
      if (fs.existsSync(full)) {
        const sha256 = await hashFile(full);
        if (sha256 === entry.sha256) {
          here.push({ file: full, sha256 });
          continue;
        }
        if (!kept(full, sha256)) {
          log(
            `media: ${path.relative(root, full)} was changed here, so it stays. Upload it with \`pnpm media push\`, or delete it to get the other version.`,
          );
          continue;
        }
      } else if (isSource(name) && !only) continue;
      missing.push({ folder, name, entry });
    }
  }
  remember(root, here);
  if (!missing.length) return 0;
  await eachAtOnce(missing, async ({ folder, name, entry }) => {
    const full = path.join(folder, name);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    // Named for the file, not only its contents: two files alike in one folder arrive at the same time.
    const partial = path.join(path.dirname(full), `.media-${entry.sha256.slice(0, 16)}-${path.basename(full)}`);
    for (let left = TRIES - 1; ; left--) {
      const signal = AbortSignal.timeout(wait(entry.size));
      try {
        const headers = await authorization(gateway);
        const res = await send(`${gateway}/files/${entry.sha256}`, { headers, signal });
        if (!res.ok || !res.body)
          throw new Error(`Downloading ${path.relative(root, full)} failed: ${res.status}. ${accessHint(res.status)}`);
        await pipeline(Readable.fromWeb(res.body as never), fs.createWriteStream(partial), { signal });
        break;
      } catch (e) {
        if (!signal.aborted) throw e;
        fs.rmSync(partial, { force: true });
        if (!left) throw new Error(`Downloading ${path.relative(root, full)} stalled ${TRIES} times.`);
        log(`media: ${path.relative(root, full)} stalled, so it's asked for again`);
      }
    }
    if ((await hashFile(partial)) !== entry.sha256) {
      fs.rmSync(partial);
      throw new Error(`${path.relative(root, full)} came back different from its manifest.`);
    }
    fs.renameSync(partial, full);
    log(`media: pulled ${path.relative(root, full)} (${megabytes(entry.size)})`);
  });
  remember(
    root,
    missing.map(({ folder, name, entry }) => ({ file: path.join(folder, name), sha256: entry.sha256 })),
  );
  return missing.length;
}

export type Leaving = { file: string; size: number };
/** Takes files out of the cloud that only earlier work uses, and keeps them here: their stored copies go once nothing
 * reaches them (cleanup.ts). One that isn't whole on this computer stays in the cloud, since that's its only copy. Without
 * `apply`, only says which. */
export async function keepHere(root: string, drafts: Iterable<string>, apply = false) {
  const leaving: Leaving[] = [];
  const notHere: Leaving[] = [];
  for (const full of drafts) {
    const folder = hostedFolderOf(full);
    if (!folder) continue;
    const name = nameIn(folder, full);
    const entry = readManifest(folder).files[name];
    if (!entry || entry.local) continue;
    const row = { file: path.relative(root, full), size: entry.size };
    if (!fs.existsSync(full) || (await hashFile(full)) !== entry.sha256) {
      notHere.push(row);
      continue;
    }
    leaving.push(row);
    if (apply)
      updateManifest(folder, files => {
        if (files[name]?.sha256 !== entry.sha256) return false;
        files[name] = { ...files[name], local: true };
        return true;
      });
  }
  return { leaving, notHere };
}

/** The hosted file at a path when it's one another computer kept, so there's nothing here to show. */
export function isElsewhere(file: string): boolean {
  const folder = hostedFolderOf(file);
  if (!folder || fs.existsSync(file)) return false;
  return Boolean(readManifest(folder).files[nameIn(folder, file)]?.local);
}

/** Drops a file's manifest entry once it's deleted here, unless an earlier version still shows its still in its place. Its
 * stored copy goes once nothing reaches it (cleanup.ts). */
export function forget(file: string, drafts?: () => ReadonlySet<string>) {
  const folder = hostedFolderOf(file);
  if (!folder || fs.existsSync(file)) return false;
  const name = nameIn(folder, file);
  // Asked before locking: the dev server calls this for every deletion in the folder, the lock's own included.
  const entry = readManifest(folder).files[name];
  if (!entry || (entry.local && drafts?.().has(file))) return false;
  return updateManifest(folder, files => !fs.existsSync(file) && delete files[name]);
}

/** Deletes hosted files here and from their manifests, whether or not they were ever downloaded: files or folders, as
 * absolute paths. Their stored copies go once nothing reaches them (cleanup.ts). */
export function drop(root: string, places: readonly string[]) {
  let dropped = 0;
  for (const folder of hostedFolders(root)) {
    const its = (name: string) => within(path.join(folder, name), places);
    for (const name of localFiles(folder)) {
      if (!its(name)) continue;
      fs.rmSync(path.join(folder, name), { force: true });
      // An empty folder would stay in the prototype's navigation, as one made to organize does.
      for (
        let at = path.dirname(path.join(folder, name));
        at !== folder && !fs.readdirSync(at).length;
        at = path.dirname(at)
      )
        fs.rmdirSync(at);
    }
    // A folder that was named goes too, once it's empty.
    for (const place of places)
      if (place.startsWith(folder + path.sep) && fs.existsSync(place) && !localFiles(folder, place).length)
        fs.rmSync(place, { recursive: true });
    if (!Object.keys(readManifest(folder).files).some(its)) continue;
    updateManifest(folder, files => {
      const going = Object.keys(files).filter(its);
      for (const name of going) delete files[name];
      dropped += going.length;
      return going.length > 0;
    });
  }
  return dropped;
}

// The credential this machine already has, so readers take no step: a GitHub Actions OIDC token in CI, a token in the
// environment (cloud agents), then the GitHub CLI, then git's own credential helper.
//
// Asked for with each request, not once for many: a GitHub Actions token is good for only a few minutes, and a job can
// spend longer than that between one request and the next. It's looked up once and shared until it's about to run out.
type Credential = { token?: string /** When it stops working, in milliseconds. */; until: number };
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
  return { token: githubToken(), until: Infinity };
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

/** The GitHub credential this machine has, if any. */
export function githubToken(): string | undefined {
  const env = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (env) return env;
  const quiet = {
    encoding: 'utf8' as const,
    stdio: ['pipe', 'pipe', 'ignore'] as ['pipe', 'pipe', 'ignore'],
    timeout: 10_000,
  };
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

/** What to do about a gateway's refusal. */
export function accessHint(status: number) {
  if (status === 401 || status === 403)
    return 'The gateway doesn’t accept this machine’s GitHub sign-in. Run `pnpm media setup --check` to see why.';
  if (status === 413) return 'The file is over what the gateway takes at once. Make it smaller.';
  return 'Run `pnpm media setup --check` to see what’s wrong.';
}

function megabytes(size: number) {
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
