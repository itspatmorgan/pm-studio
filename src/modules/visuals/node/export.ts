// Draws visuals as PNG files at their format's exact size: what the visual's page shows, drawn on its own, with nothing
// around it. It reads the studio's published manifest and draws each version on the view's own page (the preview page the
// app embeds, #studio/server previewUrl) in a browser window exactly the format's size, so Frame draws the canvas 1:1.
//
// What's drawn goes one of two places, which the person chooses each time:
// - Downloaded: handed over and kept nowhere in the studio (the app's Download, the module's `download` route), or
//   written to a folder you name (--out).
// - Saved to the project: written into its hosted-media/exports/ folder, which Media keeps in the cloud for everyone
//   with access to the repository, and recorded in its exports.json (saved.ts), so the app can show each saved file, which
//   version it came from, and whether that version has changed since (the `save` route, --save). Needs Media on.
//
//   node src/modules/visuals/node/export.ts <what…> (--out <folder> | --save) [--scale 1|2|both] [--theme light|dark|both]
//     [--url http://localhost:5173]
//
// `what` is a project (its folder or ID), a visual (ade/auto-accepted) or a version's ID. A project or visual draws the
// version its card shows: its pick, or its newest version while it has none. Run it against a running studio: `pnpm dev`,
// or `pnpm build && pnpm preview` (port 4173).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { moduleEnabled, previewUrl, type PreviewConfig } from '#studio/server';
import { FORMATS } from '../lib/formats.ts';
import type { Visual, VisualVersion, VisualsContribution } from '../visuals.ts';
import { EXPORTS_FILE, SAVED_DIR, withSaved, type SavedEntry, type SavedFile, type Scale, type Theme } from '../saved.ts';
import { drawingHash } from './drawing.ts';

/** The section's folder, where each project keeps its saved exports. */
export const SECTION_DIR = fileURLToPath(new URL('../../../visuals/', import.meta.url));

/** Saving keeps files with the project in the cloud, which is Media's: without it, there's only downloading. */
export const canSave = () => moduleEnabled('media');

export type Drawn = { visual: Visual; version: VisualVersion; scale: Scale; theme: Theme; name: string; png: Buffer };

const versionName = (version: VisualVersion) => version.path.split('/').at(-1)!.replace(/\.tsx$/, '');

/** The version a project or visual stands for: the one its card shows, its pick or else its newest. */
export const leadOf = (visual: Visual) => visual.selected ?? visual.versions.at(-1)!;

/** A file's name: the visual's folder (its slashes as dashes), the version, the format's size, then the theme and scale
 * when they aren't the default. scenes/team-control's v03 at 1120 × 720, dark, doubled: scenes-team-control-v03-1120x720-dark@2x.png. */
export function fileName(visual: Visual, version: VisualVersion, scale: Scale, theme: Theme) {
  const { width, height } = FORMATS[version.format];
  return `${visual.folder.replaceAll('/', '-')}-${versionName(version)}-${width}x${height}${theme === 'dark' ? '-dark' : ''}${scale === 2 ? '@2x' : ''}.png`;
}

/** What to draw: each named project's or visual's lead version, or the named version. */
export function chooseVersions(index: VisualsContribution, what: string[]) {
  const chosen: { visual: Visual; version: VisualVersion }[] = [];
  const add = (visual: Visual, version = leadOf(visual)) => {
    if (!chosen.some(c => c.version.studioId === version.studioId)) chosen.push({ visual, version });
  };
  for (const name of what) {
    const project = index.projects.find(p => p.id === name || p.studioId === name);
    const visual = index.visuals.find(v => v.id === name);
    const owner = index.visuals.find(v => v.versions.some(version => version.studioId === name));
    if (project) index.visuals.filter(v => v.project === project.id).forEach(v => add(v));
    else if (visual) add(visual);
    else if (owner) add(owner, owner.versions.find(v => v.studioId === name)!);
    else throw new Error(`Nothing called “${name}”: name a project, a visual (project/folder) or a version’s ID.`);
  }
  return chosen;
}

// How long a visual with no still moment is given to settle (fonts, its entrance) before it's drawn.
const SETTLE_MS = 1200;

export type DrawOptions = {
  /** The running studio's address, with its base path, such as http://localhost:5173/. */
  base: string;
  /** Projects (folder or ID), visuals (<project>/<folder>) or version IDs. */
  what: string[];
  /** Device pixels per CSS pixel: 1 for the format's exact size, 2 for a sharper file at twice the size. */
  scales: Scale[];
  themes: Theme[];
};

/** Draws each chosen version at each scale and theme, in memory. */
export async function drawVisuals({ base, what, scales, themes }: DrawOptions): Promise<Drawn[]> {
  if (!what.length) throw new Error('Name what to export: a project, a visual or a version’s ID.');
  const root = new URL(base.endsWith('/') ? base : `${base}/`);
  const response = await fetch(new URL('prototypes/manifest.json', root)).catch(() => null);
  if (!response?.ok) throw new Error(`No studio answered at ${root.href}. Start one with pnpm dev, or pass --url.`);
  const manifest = (await response.json()) as { contributions?: { visuals?: VisualsContribution } };
  const index = manifest.contributions?.visuals;
  if (!index) throw new Error('This studio has no Visuals.');
  const chosen = chooseVersions(index, what);
  const drawn: Drawn[] = [];
  // CHROME_PATH, as Lighthouse reads it, names a browser of your own; otherwise Playwright's.
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }).catch(error => {
    throw new Error(`No browser to draw with (${(error as Error).message.split('\n')[0]}). Run pnpm exec playwright install chromium.`);
  });
  try {
    for (const { visual, version } of chosen)
      for (const theme of themes)
        for (const scale of scales) {
          const { width, height } = FORMATS[version.format];
          const dark = theme === 'dark';
          const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: theme });
          try {
            // The view's own page as the app embeds it, moving (not held) so a moving visual reaches its still moment,
            // and inert, so nothing on it reacts to the pointer.
            const config: PreviewConfig = {
              target: { contributor: 'visuals', prototype: visual.project, prototypeId: visual.projectStudioId, artifact: version.path, artifactId: version.studioId },
              href: `/prototypes/${visual.projectStudioId}/artifacts/${version.studioId}`,
              dark,
              surface: 'embed',
              still: false,
              inert: true,
            };
            await page.goto(previewUrl(config, `export-${version.studioId}`, new URL('index.html', root).href), { waitUntil: 'networkidle' });
            const frame = page.locator(`[data-visual-format="${version.format}"]`).first();
            await frame.waitFor({ state: 'visible', timeout: 30_000 }).catch(() => {
              throw new Error(`${visual.id} ${versionName(version)} didn’t draw. Open it in the studio to see why.`);
            });
            // A script string, since this file runs in Node: the page has a document, this module doesn't.
            await page.evaluate('document.fonts.ready');
            await page.waitForTimeout(Math.max(SETTLE_MS, (version.still ?? 0) * 1000));
            drawn.push({ visual, version, scale, theme, name: fileName(visual, version, scale, theme), png: await frame.screenshot() });
          } finally {
            await page.close();
          }
        }
  } finally {
    await browser.close();
  }
  return drawn;
}

/** Writes drawn files into their projects' saved exports and returns their record entries, by project. The caller records
 * them in each project's exports.json (withSaved): the `save` route through the section's authority, the command line
 * directly. */
export function saveDrawn(drawn: Drawn[], by: string | null): Map<string, SavedEntry[]> {
  if (!canSave()) throw new Error('Saving keeps exports with the project in the cloud, which needs Media on. Download them instead.');
  const saved = new Map<string, SavedEntry[]>();
  const when = new Date().toISOString();
  for (const { visual, version, scale, theme, name, png } of drawn) {
    const dir = path.join(SECTION_DIR, visual.project);
    fs.mkdirSync(path.join(dir, SAVED_DIR), { recursive: true });
    fs.writeFileSync(path.join(dir, SAVED_DIR, name), png);
    const drawing = drawingHash(fs.readFileSync(path.join(dir, version.path), 'utf8'));
    const entries = saved.get(visual.project) ?? [];
    entries.push({ file: name, version: version.studioId, scale, theme, drawing, saved: when, by });
    saved.set(visual.project, entries);
  }
  return saved;
}

// The command line.
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const option = (name: string) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? args.splice(i, 2)[1] : undefined;
  };
  const flag = (name: string) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? Boolean(args.splice(i, 1)) : false;
  };
  const both = <T>(value: string | undefined, one: T[], all: T[], parse: (v: string) => T | undefined): T[] | undefined =>
    value === undefined ? one : value === 'both' ? all : parse(value) === undefined ? undefined : [parse(value)!];
  const base = option('url') ?? 'http://localhost:5173/';
  const scales = both<Scale>(option('scale'), [1], [1, 2], v => (v === '1' ? 1 : v === '2' ? 2 : undefined));
  const themes = both<Theme>(option('theme'), ['light'], ['light', 'dark'], v => (v === 'light' || v === 'dark' ? v : undefined));
  const out = option('out');
  const save = flag('save');
  try {
    if (!scales) throw new Error('--scale is 1, 2 or both.');
    if (!themes) throw new Error('--theme is light, dark or both.');
    if (Boolean(out) === save) throw new Error('Say where the files go: --out <folder> to write them there, or --save to keep them with the project.');
    if (save && !canSave()) throw new Error('--save keeps exports with the project in the cloud, which needs Media on. Use --out instead.');
    const drawn = await drawVisuals({ base, what: args, scales, themes });
    if (save) {
      for (const [project, entries] of saveDrawn(drawn, null)) {
        const record = path.join(SECTION_DIR, project, EXPORTS_FILE);
        const current = fs.existsSync(record) ? (JSON.parse(fs.readFileSync(record, 'utf8')) as SavedFile) : undefined;
        fs.writeFileSync(record, `${JSON.stringify(withSaved(current, entries), null, 2)}\n`);
        for (const entry of entries) console.log(path.relative(process.cwd(), path.join(SECTION_DIR, project, SAVED_DIR, entry.file)));
      }
    } else {
      fs.mkdirSync(path.resolve(out!), { recursive: true });
      for (const { name, png } of drawn) {
        fs.writeFileSync(path.resolve(out!, name), png);
        console.log(path.relative(process.cwd(), path.resolve(out!, name)));
      }
    }
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  }
}
