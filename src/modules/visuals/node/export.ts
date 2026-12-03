// Exports visuals as PNG files at their format's exact size: what the visual's page shows, drawn on its own at scale 1,
// with nothing around it. It reads the studio's published manifest and draws each version on the view's own page (the
// preview page the app embeds, #studio/server previewUrl) in a browser window exactly the format's size, so Frame draws
// the canvas 1:1. Files go to the project's own exports/ folder (src/visuals/<project>/exports/, which the build and the
// navigation keep apart from its visuals), outside the repository's history (.gitignore): a version's source is its view,
// and an export is made from it again whenever it's needed.
//
//   node src/modules/visuals/node/export.ts [what…] [--url http://localhost:5173] [--scale 2] [--dark] [--out <folder>]
//
// `what` is a project (its folder or ID), a visual (ade/auto-accepted) or a version's ID. Without one, every project.
// A project or visual exports its pick; a visual with no pick yet is skipped and named. A version's ID exports that
// version, picked or not. A version drawn at several formats (defineVisual `alsoAt`) gives a file for each, drawn with
// `?format=` in its address, which useFormat reads. Run it against a running studio: `pnpm dev`, or `pnpm build && pnpm preview` (port 4173). The
// module's `export` route runs the same function from the app.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { previewUrl, type PreviewConfig } from '#studio/server';
import { FORMATS, type FormatId } from '../lib/formats.ts';
import type { Visual, VisualVersion, VisualsContribution } from '../visuals.ts';

export type ExportOptions = {
  /** The running studio's address, with its base path, such as http://localhost:5173/. */
  base: string;
  /** Projects (folder or ID), visuals (<project>/<folder>) or version IDs. Empty: every project. */
  what: string[];
  /** Device pixels per CSS pixel: 1 for the format's exact size, 2 for a sharper file at twice the size. */
  scale: 1 | 2;
  dark: boolean;
  /** A folder to write to instead, as <out>/<project>/<file>.png. Without one, each project's exports/ folder. */
  out?: string;
};

export type Exported = { visual: string; version: string; format: FormatId; file: string };
export type ExportResult = { exported: Exported[]; skipped: { visual: string; reason: string }[] };

/** The section's folder, where each project keeps its exports/. */
const SECTION_DIR = fileURLToPath(new URL('../../../visuals/', import.meta.url));

const versionName = (version: VisualVersion) => version.path.split('/').at(-1)!.replace(/\.tsx$/, '');

/** A file's name: the visual's folder (its slashes as dashes), the version unless it's the pick, the format when the
 * version has more than one, the format's size, and the scale and theme when they aren't the default.
 * ade/scenes/team-control's pick at 1120 × 720 is scenes-team-control-1120x720.png; brand/article-art's pick as a social
 * post is article-art-social-portrait-1080x1350.png. */
export function fileName(visual: Visual, version: VisualVersion, scale: 1 | 2, dark: boolean, format: FormatId = version.format) {
  const { width, height } = FORMATS[format];
  const pick = visual.selected?.studioId === version.studioId;
  return [
    visual.folder.replaceAll('/', '-'),
    pick ? '' : `-${versionName(version)}`,
    (version.formats ?? [version.format]).length > 1 ? `-${format}` : '',
    `-${width}x${height}`,
    dark ? '-dark' : '',
    scale === 2 ? '@2x' : '',
    '.png',
  ].join('');
}

/** What to draw: each requested visual's pick, or the requested version. */
export function chooseVersions(index: VisualsContribution, what: string[]) {
  const chosen: { visual: Visual; version: VisualVersion }[] = [];
  const skipped: ExportResult['skipped'] = [];
  const pickOf = (visual: Visual) => {
    if (visual.selected) chosen.push({ visual, version: visual.selected });
    else skipped.push({ visual: visual.id, reason: 'No pick yet' });
  };
  if (!what.length) index.visuals.forEach(pickOf);
  for (const name of what) {
    const project = index.projects.find(p => p.id === name || p.studioId === name);
    const visual = index.visuals.find(v => v.id === name);
    const owner = index.visuals.find(v => v.versions.some(version => version.studioId === name));
    if (project) index.visuals.filter(v => v.project === project.id).forEach(pickOf);
    else if (visual) pickOf(visual);
    else if (owner) chosen.push({ visual: owner, version: owner.versions.find(v => v.studioId === name)! });
    else throw new Error(`Nothing called “${name}”: name a project, a visual (project/folder) or a version’s ID.`);
  }
  return { chosen, skipped };
}

// How long a visual with no still moment is given to settle (fonts, its entrance) before it's drawn.
const SETTLE_MS = 1200;

export async function exportVisuals({ base, what, scale, dark, out }: ExportOptions): Promise<ExportResult> {
  const root = new URL(base.endsWith('/') ? base : `${base}/`);
  const response = await fetch(new URL('prototypes/manifest.json', root)).catch(() => null);
  if (!response?.ok) throw new Error(`No studio answered at ${root.href}. Start one with pnpm dev, or pass --url.`);
  const manifest = (await response.json()) as { contributions?: { visuals?: VisualsContribution } };
  const index = manifest.contributions?.visuals;
  if (!index) throw new Error('This studio has no Visuals.');
  const { chosen, skipped } = chooseVersions(index, what);
  const exported: Exported[] = [];
  if (!chosen.length) return { exported, skipped };
  // CHROME_PATH, as Lighthouse reads it, names a browser of your own; otherwise Playwright's.
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }).catch(error => {
    throw new Error(`No browser to draw with (${(error as Error).message.split('\n')[0]}). Run pnpm exec playwright install chromium.`);
  });
  try {
    for (const { visual, version } of chosen)
      for (const format of version.formats ?? [version.format]) {
        const { width, height } = FORMATS[format];
        const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: dark ? 'dark' : 'light' });
        try {
          // The view's own page as the app embeds it, moving (not held) so a moving visual reaches its still moment, and
          // inert, so nothing on it reacts to the pointer. A format besides its first is asked for in the address.
          const search = format === version.format ? '' : `?format=${format}`;
          const config: PreviewConfig = {
            target: { contributor: 'visuals', prototype: visual.project, prototypeId: visual.projectStudioId, artifact: version.path, artifactId: version.studioId },
            href: `/prototypes/${visual.projectStudioId}/artifacts/${version.studioId}${search}`,
            dark,
            surface: 'embed',
            still: false,
            inert: true,
          };
          await page.goto(previewUrl(config, `export-${version.studioId}`, new URL('index.html', root).href), { waitUntil: 'networkidle' });
          const frame = page.locator(`[data-visual-format="${format}"]`).first();
          await frame.waitFor({ state: 'visible', timeout: 30_000 }).catch(() => {
            throw new Error(`${visual.id} ${versionName(version)} didn’t draw at ${format}. Open it in the studio to see why.`);
          });
          // A script string, since this file runs in Node: the page has a document, this module doesn't.
          await page.evaluate('document.fonts.ready');
          await page.waitForTimeout(Math.max(SETTLE_MS, (version.still ?? 0) * 1000));
          const name = fileName(visual, version, scale, dark, format);
          const file = out ? path.join(out, visual.project, name) : path.join(SECTION_DIR, visual.project, 'exports', name);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          await frame.screenshot({ path: file });
          exported.push({ visual: visual.id, version: version.studioId, format, file });
        } finally {
          await page.close();
        }
      }
  } finally {
    await browser.close();
  }
  return { exported, skipped };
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
  const base = option('url') ?? 'http://localhost:5173/';
  const scale = option('scale') === '2' ? 2 : 1;
  const outOption = option('out');
  const out = outOption ? path.resolve(outOption) : undefined;
  const dark = flag('dark');
  try {
    const { exported, skipped } = await exportVisuals({ base, what: args, scale, dark, out });
    for (const { file } of exported) console.log(path.relative(process.cwd(), file));
    for (const { visual, reason } of skipped) console.log(`${visual}: ${reason}, skipped`);
    if (!exported.length) process.exitCode = 1;
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  }
}
