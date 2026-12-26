// The pictures covers.ts asks for: taking them, keeping them, and saying which are here.
// - They sit in COVERS_DIR, outside Git and the working tree. The dev server serves them at <base>covers/ and the build
//   copies the ones the manifest names into dist/covers/ (vite-covers-plugin.js).
// - A module that keeps files somewhere besides Git can keep them for everyone (ModuleBuild.covers): the build fetches the
//   pictures it needs, and a picture taken here is saved there.
// - They're taken in a browser (Playwright), on the view's own page as the app embeds it (previewUrl), once it reports it
//   has drawn and has settled, in both colour modes: by the dev server, a few seconds after a cover's files change, and
//   by `pnpm studio covers` for any that are missing.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';
import {
  COVERS_PATH,
  COVER_PICTURE,
  COVER_THEMES,
  coverPictureName,
  type CoverRequest,
  type CoverTheme,
} from '../../core/cover.ts';
import type { CoverStore } from '../../core/modules/index.ts';
import { SHARE_HEIGHT, SHARE_WIDTH, sharePictureName } from '../../core/share.ts';
import { previewUrl, type Config } from '../../modules/view/preview/address.ts';
import { moduleBuilds } from './module-builds.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
/** Where pictures are kept on this machine. */
export const COVERS_DIR = path.join(ROOT, 'node_modules', '.cache', 'studio-covers');
// The width a picture is kept at: sharp on a card twice the size the gallery draws one.
const PICTURE_WIDTH = 800;
// How long a page is given to draw, and then to settle (fonts, its entrance).
const DRAW_MS = 45_000;
const SETTLE_MS = 2500;
const QUIET_MS = 15_000;

// An embed still drawing (PreviewHost, CanvasEmbed), and the controls over a canvas or diagram, which a picture leaves out.
const DRAWING = '[data-preview-state="loading"], [data-canvas-opening="loading"]';
const CONTROLS = '.excalidraw .layer-ui__wrapper, [data-diagram-zoom]';

type Out = { log(message: string): void; warn(message: string): void };

// The themes a request is taken in, and its pictures' names: a card's in both colour modes, a share picture once.
const themesOf = (request: CoverRequest) => (request.kind === 'share' ? (['light'] as const) : COVER_THEMES);
const nameOf = (request: CoverRequest, theme: CoverTheme) =>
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

/** The last picture the published studio (`published`, its address) shows of each card whose own isn't here yet, by the
 * permanent ID of the file it's of, fetched so a build can publish them again. A new version of the studio then goes out
 * showing its cards as they last looked, not empty, until the new pictures are taken. */
export async function lastCovers(
  requests: CoverRequest[],
  published: string,
  out: Out,
): Promise<Record<string, string>> {
  const root = new URL(published.endsWith('/') ? published : `${published}/`);
  const last: Record<string, string> = {};
  try {
    const answer = await fetch(new URL('prototypes/manifest.json', root));
    if (!answer.ok) throw new Error(`its manifest answered ${answer.status}`);
    const { covers = {} } = (await answer.json()) as { covers?: Record<string, string> };
    fs.mkdirSync(COVERS_DIR, { recursive: true });
    const queue = requests.filter(r => !r.kind && r.target.artifactId && missingPictures([r]).length);
    const bring = async ({ target }: CoverRequest) => {
      const key = covers[target.artifactId!];
      if (!key) return;
      const names = COVER_THEMES.map(theme => coverPictureName(key, theme));
      if (!names.every(name => COVER_PICTURE.test(name))) return;
      for (const name of names.filter(name => !kept(name))) {
        const picture = await fetch(new URL(`${COVERS_PATH}/${name}`, root));
        // A host may answer for a file it doesn't have with the app's own page.
        if (!picture.ok || !picture.headers.get('content-type')?.startsWith('image/webp')) return;
        const partial = path.join(COVERS_DIR, `.${name}`);
        fs.writeFileSync(partial, Buffer.from(await picture.arrayBuffer()));
        fs.renameSync(partial, path.join(COVERS_DIR, name));
      }
      last[target.artifactId!] = key;
    };
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        for (let next = queue.shift(); next; next = queue.shift()) await bring(next);
      }),
    );
  } catch (error) {
    out.warn(
      `[covers] couldn't read every last picture from ${root.href}: ${(error as Error).message}. Those cards draw their pages.`,
    );
  }
  return last;
}

/** Keeps pictures taken here with every module that keeps them for everyone, and says whether each has them all. */
export async function saveCovers(names: string[], out: Out): Promise<boolean> {
  let all = true;
  if (!names.length) return all;
  for (const [id, store] of stores()) {
    try {
      if (!(await store.save({ names, dir: COVERS_DIR, out }))) all = false;
    } catch (error) {
      all = false;
      out.warn(`[covers] ${id} couldn't keep pictures: ${(error as Error).message}`);
    }
  }
  return all;
}

// How many pictures are taken before they're kept.
const KEEP_EVERY = 24;

/** Keeps pictures while more are being taken, a few at a time, so a run that's stopped partway loses only the last of
 * them. `add` never waits; `done` does. The first time they can't be kept, it stops trying. */
export function keepAsTaken(out: Out, save = saveCovers) {
  const waiting: string[] = [];
  let last: Promise<boolean> = Promise.resolve(true);
  const flush = () => {
    const names = waiting.splice(0);
    last = last.then(able => able && save(names, out));
  };
  return {
    add(name: string) {
      waiting.push(name);
      if (waiting.length >= KEEP_EVERY) flush();
    },
    done() {
      flush();
      return last;
    },
  };
}

// Playwright's browser, one of your own (CHROME_PATH), or the Chrome this computer has.
async function openBrowser() {
  const { chromium } = await import('playwright');
  const own = process.env.CHROME_PATH;
  try {
    return await chromium.launch({ executablePath: own || undefined });
  } catch (error) {
    const chrome = own ? undefined : await chromium.launch({ channel: 'chrome' }).catch(() => undefined);
    if (chrome) return chrome;
    throw new Error(
      `No browser to take covers with (${(error as Error).message.split('\n')[0]}). Install Chrome, or run pnpm exec playwright install chromium.`,
    );
  }
}

/** How many pages are drawn at once: each waits more than it works, so a few share a processor well. */
const PAGES_AT_ONCE = Math.max(2, Math.min(8, os.availableParallelism()));

/** Takes the requests' pictures on a running studio (`base`, such as http://localhost:5173/), in both colour modes, and
 * returns the names of the files written, saying each as it's written (`taken`). A page that fails to draw is reported and skipped: its card stays live. */
export async function captureCovers(
  base: string,
  requests: CoverRequest[],
  out: Out,
  { atOnce = PAGES_AT_ONCE, taken }: { atOnce?: number; taken?: (name: string) => void } = {},
): Promise<string[]> {
  if (!requests.length) return [];
  const root = new URL(base.endsWith('/') ? base : `${base}/`);
  const browser = await openBrowser();
  const written: string[] = [];
  fs.mkdirSync(COVERS_DIR, { recursive: true });
  const queue = requests.flatMap(request => themesOf(request).map(theme => ({ request, theme })));
  const failed = new Set<CoverRequest>();
  const take = async ({ request, theme }: (typeof queue)[number]) => {
    const page = await browser.newPage({
      viewport: { width: request.width, height: request.height },
      colorScheme: theme,
    });
    try {
      await openDrawn(page, request, theme, root);
      const name = nameOf(request, theme);
      const partial = path.join(COVERS_DIR, `.${name}`);
      fs.writeFileSync(partial, await encode(await page.screenshot({ type: 'png' }), request));
      fs.renameSync(partial, path.join(COVERS_DIR, name));
      written.push(name);
      taken?.(name);
    } catch (error) {
      const message = (error as Error).message.split('\n')[0]!.replace(/ at https?:\/\/\S+/, '');
      // The studio went away (stopped, or restarting after a change to its build): nothing more can be taken.
      if (/ERR_CONNECTION_REFUSED|ERR_CONNECTION_RESET|ERR_EMPTY_RESPONSE/.test(message)) {
        queue.length = 0;
        throw new Error(`The studio at ${root.href} stopped answering, so the rest weren't taken. Run it again.`);
      }
      if (!failed.has(request)) out.warn(`[covers] ${request.label}: no picture, ${message}. Its card stays live.`);
      failed.add(request);
    } finally {
      await page.close().catch(() => {});
    }
  };
  try {
    await Promise.all(
      Array.from({ length: Math.min(atOnce, queue.length) }, async () => {
        for (let next = queue.shift(); next; next = queue.shift()) if (!failed.has(next.request)) await take(next);
      }),
    );
  } finally {
    await browser.close();
  }
  return written;
}

// Opens what a request draws, and waits until it has drawn and settled.
async function openDrawn(page: Page, request: CoverRequest, theme: CoverTheme, root: URL) {
  if (request.page) {
    // A page of the studio itself: it has drawn when the network goes quiet, or it's been given long enough, since one
    // that shows live cards may never.
    const address = new URL(request.page.slice(1), root);
    address.searchParams.set('studio-theme', theme);
    await page.goto(address.href, { timeout: DRAW_MS });
    await page.waitForLoadState('networkidle', { timeout: QUIET_MS }).catch(() => {});
    // What it embeds (a document's or canvas's views) is on it once each says it has drawn.
    await page.waitForFunction(`!document.querySelector('${DRAWING}')`, null, { timeout: DRAW_MS }).catch(() => {});
    await page.addStyleTag({ content: `${CONTROLS} { display: none !important; }` });
  } else {
    // Moving, so it reaches its still moment, and inert, so nothing on it reacts to the pointer.
    const config: Config = {
      target: request.target,
      href: request.href,
      dark: theme === 'dark',
      surface: 'embed',
      still: false,
      inert: true,
    };
    await page.goto(previewUrl(config, `cover-${request.key.slice(0, 12)}`, new URL('index.html', root).href));
    // The preview page marks its state when it has drawn (main.tsx), as it tells a host that embeds it.
    await page.waitForFunction("['ready', 'error'].includes(document.documentElement.dataset.previewState)", null, {
      timeout: DRAW_MS,
    });
    if ((await page.evaluate('document.documentElement.dataset.previewState')) === 'error')
      throw new Error('its page shows an error');
  }
  await page.evaluate('document.fonts.ready');
  await page.waitForTimeout(Math.max(SETTLE_MS, (request.still ?? 0) * 1000));
}

// A share picture is a JPEG at exactly the card's size, which every service that draws link cards reads.
async function encode(shot: Buffer, request: CoverRequest): Promise<Buffer> {
  const { default: sharp } = await import('sharp');
  return request.kind === 'share'
    ? sharp(shot)
        .resize({ width: SHARE_WIDTH, height: SHARE_HEIGHT, fit: 'cover' })
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer()
    : sharp(shot)
        .resize({ width: PICTURE_WIDTH, withoutEnlargement: true })
        .webp({ quality: 82, effort: 6, smartSubsample: true })
        .toBuffer();
}
