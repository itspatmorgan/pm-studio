// Records each featured visual's clip: a short muted loop of the visual being used, with a pointer, and its first
// frame as a poster, written where its Featured entry says: a path in the visual's project, such as
// src/prototypes/patrick/brand/hosted-media/featured/<id>.mp4 and .jpg (hosted media while Media is on, so a re-record adds nothing
// to Git's history). It reads where from the running studio's manifest, where each clip has its address. Run it against
// a running studio:
//
//   pnpm build && pnpm preview          (in one terminal)
//   node src/modules/visuals/node/record.ts [--url http://localhost:4173] [--only <id>]
//
// It needs ffmpeg on the PATH. How each clip is played is the studio's content, beside featured.json: its scenes file
// (SCENES_FILE), one scene per clip; add one when you feature a visual with a clip.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Locator, Page } from 'playwright';
import { fileURLToPath } from 'node:url';
import { SCENES_FILE, isClipAddress, type FeaturedItem } from '../featured.ts';
import { launchBrowser } from './browser.ts';

// The section's folder, where the studio's scenes are, and src/, where a clip's address points (the dev server serves
// it at the site's root).
const SECTION_DIR = fileURLToPath(new URL('../../../visuals/', import.meta.url));
const SRC = fileURLToPath(new URL('../../../', import.meta.url));

/** Helpers a scene is handed, so a studio's scenes file imports nothing from the module. */
export type SceneKit = {
  wait: (ms: number) => Promise<void>;
  /** The middle of an element, to point at. */
  center: (locator: Locator) => Promise<{ x: number; y: number }>;
  /** A component page's example, by the label above it. */
  example: (page: Page, label: string) => Locator;
};

export type Scene = {
  /** The Studio page the scene is played on. */
  href: string;
  /** The element the clip is cropped to. */
  target: (page: Page, kit: SceneKit) => Locator;
  /** Waits until the visual is settled, before the clip starts. */
  ready?: (page: Page, kit: SceneKit) => Promise<void>;
  /** What the pointer does. The clip starts when this starts. */
  play: (page: Page, pointer: Pointer, kit: SceneKit) => Promise<void>;
};

/** A scenes file's `scenes`: one scene per clip, keyed by the clip's name (hosted-media/featured/<name>.mp4). */
export type Scenes = Record<string, Scene>;

const args = process.argv.slice(2);
const option = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const BASE = option('url') ?? 'http://localhost:4173';
const ONLY = option('only');
const VIEWPORT = { width: 1600, height: 1000 };

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const center = async (locator: Locator) => {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`Nothing to point at: ${locator}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const POINTER_SVG =
  '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l15 8.5-6.5 1.5L8.5 18z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';

// A visible pointer, since recordings don't show the real one. It glides between points with an ease.
export class Pointer {
  x = 0;
  y = 0;
  page: Page;
  constructor(page: Page) {
    this.page = page;
  }
  async show(x: number, y: number) {
    this.x = x;
    this.y = y;
    // A script string, since this file runs in Node: the page has a document, this module doesn't.
    await this.page.evaluate(`{
      const dot = Object.assign(window.document.createElement('div'), { id: 'featured-pointer' });
      dot.innerHTML = ${JSON.stringify(POINTER_SVG)};
      Object.assign(dot.style, { position: 'fixed', left: '0', top: '0', zIndex: '2147483647', pointerEvents: 'none' });
      window.document.body.append(dot);
    }`);
    await this.place();
    await this.page.mouse.move(x, y);
  }
  place() {
    return this.page.evaluate(
      `window.document.getElementById('featured-pointer').style.transform = 'translate(${this.x - 3}px, ${this.y - 2}px)'`,
    );
  }
  async to({ x, y }: { x: number; y: number }, ms = 700) {
    const steps = Math.max(8, Math.round(ms / 16));
    const [fromX, fromY] = [this.x, this.y];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      this.x = fromX + (x - fromX) * e;
      this.y = fromY + (y - fromY) * e;
      await this.page.mouse.move(this.x, this.y);
      await this.place();
    }
  }
  async click(at: { x: number; y: number }, ms?: number) {
    await this.to(at, ms);
    await this.page.mouse.down();
    await wait(90);
    await this.page.mouse.up();
  }
}

const example = (page: Page, label: string) =>
  page.getByText(label, { exact: true }).first().locator('xpath=following-sibling::*[1]');

const KIT: SceneKit = { wait, center, example };

async function record(id: string, files: { video: string; poster: string }, scene: Scene) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'featured-'));
  const browser = await launchBrowser();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    colorScheme: 'light',
    recordVideo: { dir, size: VIEWPORT },
  });
  const opened = Date.now();
  const page = await context.newPage();
  await page.goto(new URL(scene.href, BASE).toString(), { waitUntil: 'networkidle' });
  const target = scene.target(page, KIT);
  await target.scrollIntoViewIfNeeded();
  await wait(1500);
  const box = await target.boundingBox();
  if (!box) throw new Error(`${id}: the target isn't on screen`);
  await scene.ready?.(page, KIT);
  const pointer = new Pointer(page);
  await pointer.show(box.x + box.width * 0.8, box.y + box.height * 0.85);
  const start = (Date.now() - opened) / 1000;
  await scene.play(page, pointer, KIT);
  const length = (Date.now() - opened) / 1000 - start;
  const video = page.video();
  await context.close();
  await browser.close();
  const raw = await video!.path();

  const even = (n: number) => Math.floor(n / 2) * 2;
  // Kept at the size it was recorded and encoded close to lossless: a clip is hosted media, so Git's size limit doesn't
  // apply to it.
  const crop = `crop=${even(box.width)}:${even(box.height)}:${Math.round(box.x)}:${Math.round(box.y)}`;
  const clip = path.join(SRC, files.video);
  const poster = path.join(SRC, files.poster);
  fs.mkdirSync(path.dirname(clip), { recursive: true });
  const ffmpeg = (...a: string[]) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
  ffmpeg('-ss', start.toFixed(2), '-t', length.toFixed(2), '-i', raw, '-vf', crop, '-an', '-c:v', 'libx264', '-crf', '20',
    '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', clip);
  ffmpeg('-i', clip, '-frames:v', '1', '-q:v', '2', poster);
  fs.rmSync(dir, { recursive: true, force: true });
  const kb = (file: string) => Math.round(fs.statSync(file).size / 1024);
  console.log(`${id}: ${length.toFixed(1)}s, ${kb(clip)} KB clip, ${kb(poster)} KB poster`);
}

// The board's list as the studio publishes it, each clip at its address, and the scenes that play its clips.
const answer = await fetch(new URL('prototypes/manifest.json', BASE.endsWith('/') ? BASE : `${BASE}/`)).catch(() => null);
if (!answer?.ok) throw new Error(`No studio answered at ${BASE}. Start one with pnpm build && pnpm preview, or pass --url.`);
const FEATURED: FeaturedItem[] =
  ((await answer.json()) as { contributions?: { visuals?: { featured?: FeaturedItem[] } } }).contributions?.visuals
    ?.featured ?? [];
const scenesPath = path.join(SECTION_DIR, SCENES_FILE);
const SCENES: Scenes = fs.existsSync(scenesPath)
  ? // SCENES_FILE, by a literal path the module checks can follow.
    ((await import('../../../visuals/featured-scenes.js')) as { scenes: Scenes }).scenes
  : {};

for (const entry of FEATURED) {
  if (!entry.clip) continue; // shown live from its view; nothing to record
  if (![entry.clip.video, entry.clip.poster].every(isClipAddress)) throw new Error(`${entry.title}: its clip isn't in a project.`);
  // A clip is named for the visual it records (…/featured/<name>.mp4), and so is its scene.
  const id = path.basename(entry.clip.video, '.mp4');
  if (ONLY && id !== ONLY) continue;
  const scene = SCENES[id];
  if (!scene) {
    console.warn(`${id}: no scene in src/visuals/${SCENES_FILE}, so its clip wasn't recorded.`);
    continue;
  }
  await record(id, entry.clip, scene);
}
