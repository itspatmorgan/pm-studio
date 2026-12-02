// Exports visuals as image files at their format's exact size, encoded for the web: what the visual's page shows, drawn
// on its own with nothing around it. It reads the studio's published manifest, plans the files (exportPlan.ts, the plan the
// Export dialog shows), and draws each version on the view's own page (the preview page the app embeds, #studio/server
// previewUrl) in a browser window exactly the format's size, so Frame draws the canvas 1:1. The browser's lossless
// capture is then encoded by sharp as the chosen type (encode, below), without metadata. Files go to the project's own
// exports/ folder (src/visuals/<project>/exports/, which the build and the navigation keep apart from its visuals), outside
// the repository's history (.gitignore): a version's source is its view, and an export is made from it again whenever
// it's needed.
//
//   node src/modules/visuals/node/export.ts [what…] [--type webp|jpeg|png] [--url http://localhost:5173] [--scale 2]
//     [--dark] [--out <folder>]
//
// `what` is a project (its folder or ID), a visual (ade/auto-accepted) or a version's ID. Without one, every project.
// A project or visual exports its pick; a visual with no pick yet is skipped and named. A version's ID exports that
// version, picked or not. A version drawn at several formats (defineVisual `alsoAt`) gives a file for each, drawn with
// `?format=` in its address, which useFormat reads. The type is WebP unless named. Run it against a running studio:
// `pnpm dev`, or `pnpm build && pnpm preview` (port 4173). The module's `export` route runs the same function from the app.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { previewUrl, type PreviewConfig } from '#studio/server';
import type { FormatId } from '../lib/formats.ts';
import { FILE_TYPES, isFileType, planExport, type ExportSettings, type FileType } from '../exportPlan.ts';
import type { VisualsContribution } from '../visuals.ts';

export type ExportOptions = ExportSettings & {
  /** The running studio's address, with its base path, such as http://localhost:5173/. */
  base: string;
  /** Projects (folder or ID), visuals (<project>/<folder>) or version IDs. Empty: every project. */
  what: string[];
  /** A folder to write to instead, as <out>/<project>/<file>. Without one, each project's exports/ folder. */
  out?: string;
};

export type Exported = { visual: string; version: string; format: FormatId; file: string; bytes: number };
export type ExportResult = { exported: Exported[]; skipped: { visual: string; reason: string }[] };

/** The section's folder, where each project keeps its exports/. */
const SECTION_DIR = fileURLToPath(new URL('../../../visuals/', import.meta.url));

// How long a visual with no still moment is given to settle (fonts, its entrance) before it's drawn.
const SETTLE_MS = 1200;

/** A lossless capture encoded for the web, the way the site prepares its images (scripts/image.mjs on itspatmorgan.com):
 * WebP at quality 82, JPEG through mozjpeg at 85 with full colour detail (text and edges stay crisp), PNG lossless at the
 * strongest compression. sharp writes no metadata unless asked, and the colours stay sRGB. */
export function encode(capture: Buffer, type: FileType, dark = false) {
  const image = sharp(capture);
  if (type === 'webp') return image.webp({ quality: 82, effort: 6, smartSubsample: true }).toBuffer();
  if (type === 'jpeg') return image.flatten({ background: dark ? '#000000' : '#ffffff' }).jpeg({ quality: 85, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer();
  return image.png({ compressionLevel: 9, effort: 10, adaptiveFiltering: true }).toBuffer();
}

export async function exportVisuals({ base, what, type, scale, dark, out }: ExportOptions): Promise<ExportResult> {
  const root = new URL(base.endsWith('/') ? base : `${base}/`);
  const response = await fetch(new URL('prototypes/manifest.json', root)).catch(() => null);
  if (!response?.ok) throw new Error(`No studio answered at ${root.href}. Start one with pnpm dev, or pass --url.`);
  const manifest = (await response.json()) as { contributions?: { visuals?: VisualsContribution } };
  const index = manifest.contributions?.visuals;
  if (!index) throw new Error('This studio has no Visuals.');
  const { files, skipped } = planExport(index, what, { type, scale, dark });
  const exported: Exported[] = [];
  if (!files.length) return { exported, skipped };
  // CHROME_PATH, as Lighthouse reads it, names a browser of your own; otherwise Playwright's.
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }).catch(error => {
    throw new Error(`No browser to draw with (${(error as Error).message.split('\n')[0]}). Run pnpm exec playwright install chromium.`);
  });
  try {
    for (const { visual, version, format, width, height, name } of files) {
      const page = await browser.newPage({
        viewport: { width: width / scale, height: height / scale },
        deviceScaleFactor: scale,
        colorScheme: dark ? 'dark' : 'light',
      });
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
          throw new Error(`${visual.id} ${version.path} didn’t draw at ${format}. Open it in the studio to see why.`);
        });
        // A script string, since this file runs in Node: the page has a document, this module doesn't.
        await page.evaluate('document.fonts.ready');
        await page.waitForTimeout(Math.max(SETTLE_MS, (version.still ?? 0) * 1000));
        const file = out ? path.join(out, visual.project, name) : path.join(SECTION_DIR, visual.project, 'exports', name);
        const encoded = await encode(await frame.screenshot({ type: 'png' }), type, dark);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, encoded);
        exported.push({ visual: visual.id, version: version.studioId, format, file, bytes: encoded.length });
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
  const type = option('type') ?? 'webp';
  const outOption = option('out');
  const out = outOption ? path.resolve(outOption) : undefined;
  const dark = flag('dark');
  const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
  try {
    if (!isFileType(type)) throw new Error(`--type is one of ${Object.keys(FILE_TYPES).join(', ')}.`);
    const { exported, skipped } = await exportVisuals({ base, what: args, type, scale, dark, out });
    for (const { file, bytes } of exported) console.log(`${path.relative(process.cwd(), file)}  ${kb(bytes)}`);
    for (const { visual, reason } of skipped) console.log(`${visual}: ${reason}, skipped`);
    if (!exported.length) process.exitCode = 1;
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  }
}
