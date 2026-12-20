// Makes a film: films the takes its edits use, cuts them in, and renders each edit. Then, once the cut is approved, keeps it.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { moduleEnabled } from '#studio/server';
import { inStep, takesOf } from '../edit.ts';
import type { Track } from '../take.ts';
import { SHAPES } from './cut.ts';

const FILMS = fileURLToPath(new URL('../../../../films/', import.meta.url));
const HYPERFRAMES = path.join(FILMS, 'node_modules', '.bin', 'hyperframes');
/** Kept films are pulled by every clone and published with the site, whose host takes no file over 25 MB. */
const LIMIT = 25 * 1024 * 1024;

const HELP = `node src/modules/film/node/make.ts <film>

  --shape wide,tall      the edits to make (all of them unless set)
  --draft                film at 10 frames a second and render quickly, to look at the cut
  --refilm rua,studio    film these again though their scripts haven't changed ("all" for every take)
  --url <studio>         the running studio (http://localhost:5173)

node src/modules/film/node/make.ts <film> --keep <folder>/<name> [--still 4]

  Keeps the last full render, ready to post: <name>-<shape>.mp4, and a picture of the moment at --still seconds.
  The folder is inside a hosted-media/ folder, so Media keeps it out of Git. Keeping it again replaces it. Then clears the frames it was
  filmed as, which take a gigabyte or more.

films/<film>/ holds the takes (<name>.take.ts) and a HyperFrames project for each shape (${Object.keys(SHAPES).join(', ')}).
Writes renders/<shape>.mp4 and <shape>.jpg, a still of every second.`;

const here = (file: string) => path.relative(process.cwd(), file);
const size = (file: string) => `${(fs.statSync(file).size / 1024 / 1024).toFixed(1)} MB`;

/** Runs a program and shows what it says, or with `quiet` only what it said when it failed. */
function run(command: string, args: string[], { cwd = process.cwd(), quiet = false } = {}) {
  const out = quiet ? 'pipe' : 'inherit';
  const { error, status, stdout, stderr } = spawnSync(command, args, { cwd, stdio: ['ignore', out, out], maxBuffer: 256 * 1024 * 1024, env: { ...process.env, DO_NOT_TRACK: '1', HYPERFRAMES_NO_TELEMETRY: '1' } });
  if (error) throw new Error(`${path.basename(command)} didn't start: ${error.message}`);
  if (status && quiet) console.error(`${stdout}${stderr}`);
  if (status) throw new Error(`${path.basename(command)} ${args[0]} stopped with ${status}.`);
}
const ffmpeg = (...args: string[]) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

const trackOf = (dir: string, take: string): Track | null => {
  const file = path.join(dir, 'out', take, 'track.json');
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Track) : null;
};

/** Whether a take has to be filmed: never filmed at this shape, changed since, or only drafted when the film is for real. */
function stale(dir: string, take: string, shape: string, fps: number) {
  const track = trackOf(dir, take);
  const cut = path.join(dir, 'out', take, `${shape}.mp4`);
  return !track || !fs.existsSync(cut) || track.fps < fps || fs.statSync(path.join(dir, `${take}.take.ts`)).mtimeMs > fs.statSync(cut).mtimeMs;
}

function make(dir: string, shapes: string[], { draft, refilm, url }: { draft: boolean; refilm: string[]; url: string }) {
  if (!fs.existsSync(HYPERFRAMES)) throw new Error('The editing tools aren’t installed. Run pnpm install --ignore-workspace --ignore-scripts in films/.');
  const fps = draft ? 10 : 60;
  const edits = shapes.map(shape => ({ shape, file: path.join(dir, shape, 'index.html') }));
  const takes = new Map<string, string[]>();
  for (const { shape, file } of edits)
    for (const take of takesOf(fs.readFileSync(file, 'utf8'))) {
      if (!fs.existsSync(path.join(dir, `${take}.take.ts`))) throw new Error(`${here(file)} uses ${take}, which has no ${take}.take.ts.`);
      takes.set(take, [...(takes.get(take) ?? []), shape]);
    }
  for (const take of refilm) if (take !== 'all' && !takes.has(take)) throw new Error(`These edits use no take called “${take}”. They use ${[...takes.keys()].join(', ')}.`);

  // One at a time: two at once slow the studio enough for pages to arrive late.
  for (const [take, its] of takes)
    if (refilm.includes('all') || refilm.includes(take) || its.some(shape => stale(dir, take, shape, fps)))
      run(process.execPath, [path.join(dir, `${take}.take.ts`), '--shape', its.join(','), '--fps', String(fps), '--url', url]);

  fs.mkdirSync(path.join(dir, 'renders'), { recursive: true });
  for (const { shape, file } of edits) {
    const html = fs.readFileSync(file, 'utf8');
    const used = takesOf(html);
    const next = inStep(html, Object.fromEntries(used.map(take => [take, trackOf(dir, take)!])));
    if (next !== html) fs.writeFileSync(file, next);
    const footage = path.join(dir, shape, 'assets', 'footage');
    fs.rmSync(footage, { recursive: true, force: true });
    fs.mkdirSync(footage, { recursive: true });
    for (const take of used) fs.copyFileSync(path.join(dir, 'out', take, `${shape}.mp4`), path.join(footage, `${take}.mp4`));

    const render = path.join(dir, 'renders', `${shape}${draft ? '-draft' : ''}`);
    run(HYPERFRAMES, ['check', shape], { cwd: dir, quiet: true });
    console.log(`Rendering ${shape}.`);
    run(HYPERFRAMES, ['render', shape, '-o', `${render}.mp4`, '-f', draft ? '30' : '60', '-q', draft ? 'draft' : 'delivery', '--video-frame-format', 'png'], { cwd: dir, quiet: true });
    const seconds = Number(/data-composition-id="[^"]*"[^>]*data-duration="([\d.]+)"/.exec(html)?.[1] ?? 60);
    ffmpeg('-i', `${render}.mp4`, '-vf', `fps=1,scale=-2:360,tile=5x${Math.ceil(seconds / 5)}`, '-frames:v', '1', `${render}.jpg`);
    console.log(`${here(render)}.mp4, ${size(`${render}.mp4`)}. Look at ${path.basename(render)}.jpg.`);
  }
}

function keep(dir: string, shapes: string[], to: string, still: string) {
  if (!moduleEnabled('media')) throw new Error('Keeping a film needs Media on: a video in Git stays in every clone for good.');
  if (!path.resolve(to).startsWith(path.resolve('src') + path.sep) || !path.dirname(to).split(path.sep).includes('hosted-media')) throw new Error('Keep it in a hosted-media/ folder under src/, such as src/visuals/<project>/hosted-media/<name>.');
  fs.mkdirSync(path.dirname(to), { recursive: true });
  for (const shape of shapes) {
    const render = path.join(dir, 'renders', `${shape}.mp4`);
    if (!fs.existsSync(render)) throw new Error(`There's no full render of ${shape} yet. Make the film without --draft first.`);
    const part = path.join(dir, 'renders', `${shape}-keep.mp4`);
    // A quarter of the render's size, and the same to look at.
    ffmpeg('-i', render, '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart', part);
    if (fs.statSync(part).size > LIMIT) throw new Error(`${shape} is ${size(part)}, over the 25 MB a kept film may be. Shorten it. It's at ${here(part)}.`);
    const file = `${to}-${shape}.mp4`;
    fs.copyFileSync(part, file);
    fs.rmSync(part);
    ffmpeg('-ss', still, '-i', render, '-frames:v', '1', '-q:v', '3', `${to}-${shape}.jpg`);
    console.log(`${here(file)}, ${size(file)}`);
  }
  const out = path.join(dir, 'out');
  for (const take of fs.existsSync(out) ? fs.readdirSync(out) : []) fs.rmSync(path.join(out, take, 'frames'), { recursive: true, force: true });
}

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { shape: { type: 'string' }, draft: { type: 'boolean', default: false }, refilm: { type: 'string' }, url: { type: 'string', default: 'http://localhost:5173' }, keep: { type: 'string' }, still: { type: 'string', default: '4' }, help: { type: 'boolean', default: false } },
  });
  const [film] = positionals;
  if (values.help || !film) console.log(HELP);
  else {
    const dir = path.join(FILMS, film);
    const all = Object.keys(SHAPES).filter(shape => fs.existsSync(path.join(dir, shape, 'index.html')));
    if (!all.length) throw new Error(`films/${film}/ has no edits: a folder named ${Object.keys(SHAPES).join(', ')} with an index.html.`);
    const shapes = values.shape?.split(',') ?? all;
    for (const shape of shapes) if (!all.includes(shape)) throw new Error(`films/${film}/ has no ${shape} edit. It has ${all.join(', ')}.`);
    if (values.keep) keep(dir, shapes, values.keep, values.still);
    else make(dir, shapes, { draft: values.draft, refilm: values.refilm?.split(',') ?? [], url: values.url });
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
