// Captured covers (src/platform/core/cover.ts): pictures of the pages index cards show, so an index costs what its
// pictures do instead of booting a page for every card. This keeps them:
// - Each cover is named by a key, a fingerprint of what it's drawn from: the item's folder, its system, the app's styles,
//   the page's address and size, and the recipe. Any change there makes a new key, and the card draws the page live until
//   a picture for it is taken. Something drawn from files outside those (a view importing another prototype's code) can
//   keep an old picture; `pnpm studio covers --all` takes every picture again.
// - Pictures sit in COVERS_DIR, outside Git and the working tree. The dev server serves them at <base>covers/ and the
//   build copies the ones the manifest names into dist/covers/ (vite-covers-plugin.js).
// - A module that keeps files somewhere besides Git can keep them for everyone (ModuleBuild.covers, Media): the build
//   fetches the pictures it needs, and a picture taken here is saved there.
// - They're taken in a browser (Playwright), on the view's own page as the app embeds it (previewUrl), once it reports
//   it has drawn and has settled, in both colour modes: by the dev server, a few seconds after a cover's files change,
//   and by `pnpm studio covers` for any that are missing.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COVER_RECIPE,
  COVER_THEMES,
  coverPictureName,
  type CoverRequest,
  type ModuleCoverRequest,
} from '../../core/cover.ts';
import { isModuleSection } from '../../core/roots.ts';
import { SHARE_HEIGHT, SHARE_RECIPE, SHARE_WIDTH, sharePictureName, type ShareSource } from '../../core/share.ts';
import { previewUrl, type Config } from '../../modules/view/preview/address.ts';
import { PLATFORM_ID, SYSTEM_SPECS } from '../../modules/systems/node/systems.js';
import { moduleBuilds } from './module-builds.js';
import type { CoverStore } from '../../core/modules/index.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
/** Where pictures are kept on this machine. */
export const COVERS_DIR = path.join(ROOT, 'node_modules', '.cache', 'studio-covers');
const STYLES = path.join(ROOT, 'src', 'platform', 'app', 'styles.css');
// The width a picture is kept at: sharp on a card twice the size the gallery draws one.
const PICTURE_WIDTH = 800;
// How long a page is given to settle (fonts, its entrance) after it reports it has drawn.
const SETTLE_MS = 2500;
// Hosted files are fetched to their folder; their manifest says what they are, so it stands for them.
const HOSTED = 'hosted-media';
const SKIP = new Set(['node_modules', '.git', '.DS_Store']);

type Out = { log(message: string): void; warn(message: string): void };

// File hashes by path, reused while a file's size and modification time stay the same, so working out every key again
// (as the dev server does after each change) reads only what changed.
const hashes = new Map<string, { size: number; mtime: number; hash: string }>();
function fileHash(file: string) {
  const stat = fs.statSync(file);
  const known = hashes.get(file);
  if (known && known.size === stat.size && known.mtime === stat.mtimeMs) return known.hash;
  const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  hashes.set(file, { size: stat.size, mtime: stat.mtimeMs, hash });
  return hash;
}

function treeLines(dir: string, base: string, lines: string[]) {
  if (!fs.existsSync(dir)) return lines;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === HOSTED) {
        const manifest = path.join(full, 'media.json');
        if (fs.existsSync(manifest)) lines.push(`${path.relative(base, manifest)}\0${fileHash(manifest)}`);
      } else treeLines(full, base, lines);
    } else if (entry.isFile()) lines.push(`${path.relative(base, full)}\0${fileHash(full)}`);
  }
  return lines;
}

/** A cover's key: the recipe, what it draws (`parts`), and the contents of the files and folders it's drawn from. Paths
 * are taken relative to the studio, so the same files give the same key on every machine. */
export function coverKey(parts: unknown[], inputs: string[]): string {
  const hash = crypto.createHash('sha256').update(JSON.stringify([COVER_RECIPE, ...parts]));
  for (const input of inputs) {
    const rel = path.relative(ROOT, input).split(path.sep).join('/');
    hash.update(`\n#${rel}\n`);
    if (!fs.existsSync(input)) continue;
    if (fs.statSync(input).isDirectory()) hash.update(treeLines(input, ROOT, []).join('\n'));
    else hash.update(fileHash(input));
  }
  return hash.digest('hex');
}

type PrototypeEntry = {
  id: string;
  contributorKey: string;
  studioId?: string;
  cover?: string;
  share?: ShareSource;
  system: string;
  screens: { width: number }[];
  artifacts: { path: string; studioId?: string; fileType: string }[];
};

/** The picture a prototype's card wants, for one read from `dir`: its cover drawn at its first screen's width, cropped
 * to the card's shape (ItemCover). Only a view's: a screen shows a page of the studio itself, which no folder stands for,
 * so its card stays live. */
export function prototypeCoverRequest(entry: PrototypeEntry, dir: string, aspect = 16 / 10): CoverRequest | undefined {
  const file = entry.cover ? entry.artifacts.find(a => a.studioId === entry.cover) : undefined;
  if (!file?.studioId || file.fileType !== 'view') return undefined;
  const width = entry.screens[0]?.width ?? 1440;
  return itemCoverRequest(
    entry,
    { path: file.path, studioId: file.studioId },
    {
      width,
      height: Math.round(width / aspect),
      inputs: [dir],
    },
  );
}

// The widest a view is laid out for its share picture: a card is small, so a page drawn at desktop width would shrink its
// text out of reading. At this width it's drawn near its real size, and still in its desktop layout.
const SHARE_PAGE_WIDTH = 1024;

/** The picture a link to an item shows when it's shared (src/platform/core/share.ts), when it's of a view: the view at its
 * item's first screen's width up to SHARE_PAGE_WIDTH, at the card's shape. An image file or the studio's card needs no picture taken. */
export function shareRequest(entry: PrototypeEntry, dir: string): CoverRequest | undefined {
  const view = entry.share && 'view' in entry.share ? entry.share.view : undefined;
  const file = view ? entry.artifacts.find(a => a.studioId === view) : undefined;
  if (!file?.studioId) return undefined;
  if (file.fileType === 'screens') return screenShareRequest(entry, file as { path: string; studioId: string }, dir);
  const width = Math.min(entry.screens[0]?.width ?? 1440, SHARE_PAGE_WIDTH);
  const height = Math.round((width * SHARE_HEIGHT) / SHARE_WIDTH);
  const request = itemCoverRequest(entry, file as { path: string; studioId: string }, {
    width,
    height,
    parts: [SHARE_RECIPE],
    inputs: [dir],
  });
  return request && { ...request, label: `${request.label} (share)`, kind: 'share' };
}

// A screen is a page of the studio itself (src/modules/screens/screen.ts): { address, width, scene?, theme? }. Its
// picture is that page, taken in light mode, and follows the screen file and the app's shell and styles.
const APP = path.join(ROOT, 'src', 'platform', 'app');
function screenShareRequest(entry: PrototypeEntry, file: { path: string; studioId: string }, dir: string) {
  let screen: { address?: unknown; width?: unknown; scene?: unknown };
  try {
    screen = JSON.parse(fs.readFileSync(path.join(dir, file.path), 'utf8'));
  } catch {
    return undefined;
  }
  if (typeof screen.address !== 'string' || !screen.address.startsWith('/') || typeof screen.width !== 'number')
    return undefined;
  const scene = typeof screen.scene === 'string' ? screen.scene : undefined;
  const [pathname, query = ''] = screen.address.split('#')[0]!.split('?');
  const params = new URLSearchParams(query);
  if (scene) params.set('studio-scene', scene);
  params.set('studio-theme', 'light');
  const page = `${pathname}?${params}`;
  const width = screen.width;
  const request = itemCoverRequest(entry, file, {
    width,
    height: Math.round((width * SHARE_HEIGHT) / SHARE_WIDTH),
    parts: [SHARE_RECIPE, page],
    inputs: [path.join(dir, file.path), APP],
  });
  return request && { ...request, label: `${request.label} (share)`, kind: 'share' as const, page };
}

/** Finishes a module's request for a picture of one of its section items' files (ModuleCoverRequest). */
export const moduleCoverRequest = (entry: PrototypeEntry, request: ModuleCoverRequest) =>
  itemCoverRequest(entry, request.artifact, request);

/** Finishes a module's request for the picture a link to one of its items shows (ModuleBuild.manifest `shares`). */
export function moduleShareRequest(entry: PrototypeEntry, request: ModuleCoverRequest): CoverRequest | undefined {
  const finished = itemCoverRequest(entry, request.artifact, {
    ...request,
    parts: [SHARE_RECIPE, ...(request.parts ?? [])],
  });
  return finished && { ...finished, label: `${finished.label} (share)`, kind: 'share' };
}

function itemCoverRequest(
  entry: PrototypeEntry,
  file: { path: string; studioId: string },
  {
    width,
    height,
    still,
    parts = [],
    inputs,
    search,
  }: { width: number; height: number; still?: number; parts?: unknown[]; inputs: string[]; search?: string },
): CoverRequest | undefined {
  if (!entry.studioId) return undefined;
  const section = isModuleSection(entry.contributorKey) ? entry.contributorKey : 'prototypes';
  const target = {
    contributor: entry.contributorKey,
    prototype: entry.id,
    prototypeId: entry.studioId,
    artifact: file.path,
    artifactId: file.studioId,
  };
  const href = `/${section}/${entry.studioId}/artifacts/${file.studioId}${search ? `?${search}` : ''}`;
  const specs = SYSTEM_SPECS as Record<string, { dir: string }>;
  const system = specs[entry.system] ?? specs[PLATFORM_ID as string]!;
  const key = coverKey([target, href, width, height, ...parts], [...inputs, path.join(ROOT, system.dir), STYLES]);
  return {
    key,
    label: `${entry.contributorKey}/${entry.id}/${file.path}`,
    target,
    href,
    width,
    height,
    ...(still && { still }),
  };
}

// The themes a request is taken in, and its pictures' names: a card's in both colour modes, a share picture once.
const themesOf = (request: CoverRequest) => (request.kind === 'share' ? (['light'] as const) : COVER_THEMES);
const nameOf = (request: CoverRequest, theme: (typeof COVER_THEMES)[number]) =>
  request.kind === 'share' ? sharePictureName(request.key) : coverPictureName(request.key, theme);
/** The file names of the pictures a request wants. */
export const pictureNames = (request: CoverRequest) => themesOf(request).map(theme => nameOf(request, theme));
const kept = (name: string) => fs.existsSync(path.join(COVERS_DIR, name));

/** The covers cards can show: the key of each request with a picture in every colour mode here, by the permanent ID of
 * the file it's of (the manifest's `covers`). */
export const readyCovers = (requests: CoverRequest[]): Record<string, string> =>
  Object.fromEntries(
    requests
      .filter(r => !r.kind && r.target.artifactId && pictureNames(r).every(kept))
      .map(r => [r.target.artifactId!, r.key])
      .sort(([a], [b]) => a!.localeCompare(b!)),
  );

/** The share pictures here, by the permanent ID of the item each is for (src/platform/core/share.ts). */
export const readyShares = (requests: CoverRequest[]): Record<string, string> =>
  Object.fromEntries(
    requests
      .filter(r => r.kind === 'share' && r.target.prototypeId && kept(sharePictureName(r.key)))
      .map(r => [r.target.prototypeId!, sharePictureName(r.key)]),
  );

/** The picture files the requests want that aren't here. */
export const missingPictures = (requests: CoverRequest[]) =>
  [...new Set(requests.flatMap(pictureNames))].filter(name => !kept(name));

const stores = () =>
  (moduleBuilds() as [string, { covers?: CoverStore }][]).flatMap(([id, build]) =>
    build.covers ? [[id, build.covers] as const] : [],
  );

/** Fetches pictures missing here from the modules that keep them (ModuleBuild.covers), and says how many came. */
export async function fetchCovers(requests: CoverRequest[], out: Out): Promise<number> {
  let fetched = 0;
  for (const [id, store] of stores()) {
    const names = missingPictures(requests);
    if (!names.length) break;
    fs.mkdirSync(COVERS_DIR, { recursive: true });
    try {
      fetched += await store.fetch({ names, dir: COVERS_DIR, out });
    } catch (error) {
      out.warn(`[covers] ${id} couldn't fetch pictures: ${(error as Error).message}`);
    }
  }
  return fetched;
}

/** Keeps pictures taken here with every module that keeps them for everyone. */
export async function saveCovers(names: string[], out: Out) {
  if (!names.length) return;
  for (const [id, store] of stores()) {
    try {
      await store.save({ names, dir: COVERS_DIR, out });
    } catch (error) {
      out.warn(`[covers] ${id} couldn't keep pictures: ${(error as Error).message}`);
    }
  }
}

/** Takes the requests' pictures on a running studio (`base`, such as http://localhost:5173/), in both colour modes, and
 * returns the names of the files written. A page that fails to draw is reported and skipped: its card stays live. */
export async function captureCovers(base: string, requests: CoverRequest[], out: Out): Promise<string[]> {
  if (!requests.length) return [];
  const { chromium } = await import('playwright');
  const { default: sharp } = await import('sharp');
  const root = new URL(base.endsWith('/') ? base : `${base}/`);
  // CHROME_PATH names a browser of your own, as Visuals' export reads it; otherwise Playwright's.
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }).catch(error => {
    throw new Error(
      `No browser to take covers with (${(error as Error).message.split('\n')[0]}). Run pnpm exec playwright install chromium.`,
    );
  });
  const written: string[] = [];
  fs.mkdirSync(COVERS_DIR, { recursive: true });
  try {
    for (const request of requests) {
      for (const theme of themesOf(request)) {
        const page = await browser.newPage({
          viewport: { width: request.width, height: request.height },
          colorScheme: theme,
        });
        try {
          // Moving, so it reaches its still moment, and inert, so nothing on it reacts to the pointer.
          const config: Config = {
            target: request.target,
            href: request.href,
            dark: theme === 'dark',
            surface: 'embed',
            still: false,
            inert: true,
          };
          if (request.page) {
            // A page of the studio itself: it has drawn when the network goes quiet.
            await page.goto(new URL(request.page.slice(1), root).href, { waitUntil: 'networkidle', timeout: 45_000 });
          } else {
            await page.goto(previewUrl(config, `cover-${request.key.slice(0, 12)}`, new URL('index.html', root).href));
            // The preview page marks its state when it has drawn (main.tsx), as it tells a host that embeds it.
            await page.waitForFunction(
              "['ready', 'error'].includes(document.documentElement.dataset.previewState)",
              null,
              { timeout: 45_000 },
            );
            if ((await page.evaluate('document.documentElement.dataset.previewState')) === 'error')
              throw new Error('its page shows an error');
          }
          await page.evaluate('document.fonts.ready');
          await page.waitForTimeout(Math.max(SETTLE_MS, (request.still ?? 0) * 1000));
          const shot = await page.screenshot({ type: 'png' });
          // A share picture is a JPEG at exactly the card's size, which every service that draws link cards reads.
          const data =
            request.kind === 'share'
              ? await sharp(shot)
                  .resize({ width: SHARE_WIDTH, height: SHARE_HEIGHT, fit: 'cover' })
                  .jpeg({ quality: 85, mozjpeg: true })
                  .toBuffer()
              : await sharp(shot)
                  .resize({ width: PICTURE_WIDTH, withoutEnlargement: true })
                  .webp({ quality: 82, effort: 6, smartSubsample: true })
                  .toBuffer();
          const name = nameOf(request, theme);
          const partial = path.join(COVERS_DIR, `.${name}`);
          fs.writeFileSync(partial, data);
          fs.renameSync(partial, path.join(COVERS_DIR, name));
          written.push(name);
        } catch (error) {
          const message = (error as Error).message.split('\n')[0]!.replace(/ at https?:\/\/\S+/, '');
          // The studio went away (stopped, or restarting after a change to its build): nothing more can be taken.
          if (/ERR_CONNECTION_REFUSED|ERR_CONNECTION_RESET|ERR_EMPTY_RESPONSE/.test(message))
            throw new Error(`The studio at ${root.href} stopped answering, so the rest weren't taken. Run it again.`);
          out.warn(`[covers] ${request.label}: no picture, ${message}. Its card stays live.`);
          break;
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
  return written;
}
