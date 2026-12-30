// Films one take: pnpm film <name>.take.ts [--shape wide,square,tall] [--fps 30] [--url http://localhost:5173] [--again]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { runnerImport } from 'vite';
import type { Take, Track } from '../lib/take.ts';
import { drawStills } from './board.ts';
import { compose } from './compose.ts';
import { cleanFilm, densityFor, sheet } from './cut.ts';
import { record, viewportOf } from './record.ts';
import { takeHash } from './scripts.ts';
import { SHAPES } from './sizes.ts';
import { RATE } from './sound.ts';
import { ROOT, workOf } from './workspace.ts';

const HELP = `pnpm film <name>.take.ts

  --shape wide,square,tall   the cuts to make of it (wide unless set)
  --footage                  no cuts, only what an edit is made from
  --fps 30                   frames a second; 60 for fast motion, at twice the time and space
  --half                     at half its size, for a rough cut
  --url <studio>             the running studio (http://localhost:5173)
  --dark                     in dark mode, with what the take’s own dark settings change, kept beside the light one
  --stills                   only the pictures a storyboard needs of it, for the edits named (make.ts --board)
  --again                    cut what was filmed last time again, without filming

Writes to footage/<name>/ in its video's folder in the cutting room: the cuts, clean.mp4 (no pointer or camera), sound.wav (for a take that records it), sheet.jpg and track.json.`;

/** Keeps what the page played. */
const wav = (samples: Buffer, file: string) =>
  new Promise<void>((resolve, reject) => {
    const child = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    child.on('error', reject);
    child.on('close', code => (code ? reject(new Error(`ffmpeg stopped with ${code}.`)) : resolve()));
    child.stdin.end(samples);
  });

/** One take by itself as a video: a single shot of all of it. */
async function cut(file: string, dir: string, track: Track, shape: string) {
  const name = path.basename(file, '.take.ts');
  const size = SHAPES[shape];
  const html = `<!doctype html><meta charset="utf-8"><style>*{margin:0}.shot{position:absolute;inset:0;width:100%;height:100%}</style><div data-composition-id="main" data-start="0" data-width="${size.width}" data-height="${size.height}" data-duration="${track.pointer.length / track.fps}"><video id="shot-1" class="clip shot" src="assets/footage/${name}.mp4" data-start="0" data-media-start="0" data-duration="${track.pointer.length / track.fps}"${track.sound ? ' data-sound="0"' : ''}></video></div>`;
  await compose({ dir: path.dirname(file), folder: dir, html, size, scale: track.half ? 0.5 : 1, footage: path.dirname(dir), tracks: { [name]: track }, shape }, path.join(dir, `${shape}.mp4`), { fps: track.fps, crf: 18, preset: 'medium' });
}

export async function filmTake(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { shape: { type: 'string', default: 'wide' }, fps: { type: 'string', default: '30' }, half: { type: 'boolean', default: false }, dark: { type: 'boolean', default: false }, stills: { type: 'string' }, footage: { type: 'boolean', default: false }, url: { type: 'string', default: 'http://localhost:5173' }, again: { type: 'boolean', default: false }, help: { type: 'boolean', default: false } },
  });
  if (values.help) return void console.log(HELP);
  if (positionals.length !== 1) throw new Error('Film one take at a time.');
  const file = path.resolve(positionals[0]);
  if (!fs.existsSync(file)) throw new Error(`There is no take at ${positionals[0]}.`);
  // Loaded by Vite, as everything in a prototype is.
  const { default: written } = (await runnerImport<{ default?: Take }>(file, { configFile: false, root: ROOT, logLevel: 'error' })).module;
  if (!written?.address || !written.play) throw new Error(`${path.basename(file)} exports no take: export default { address, play } satisfies Take.`);
  const take: Take = values.dark ? { ...written, ...written.dark, theme: 'dark' } : written;
  const shapes = values.shape.split(',');
  for (const s of shapes) if (!SHAPES[s]) throw new Error(`No shape “${s}”. There are ${Object.keys(SHAPES).join(', ')}.`);
  const fps = Number(values.fps);
  if (!Number.isInteger(fps) || fps < 1 || fps > 120) throw new Error('--fps is a whole number from 1 to 120.');

  const answers = async () => {
    if (!(await fetch(values.url).catch(() => null))?.ok) throw new Error(`No studio answered at ${values.url}. Start one with pnpm dev, or pass --url.`);
  };
  if (values.stills) {
    await answers();
    return drawStills(take, file, values.stills.split(','), values.url, values.dark);
  }

  const dir = path.join(workOf(path.dirname(file), values.dark).footage, path.basename(file, '.take.ts'));
  const kept = path.join(dir, 'track.json');
  const began = Date.now();
  let track: Track;
  if (values.again) {
    if (!fs.existsSync(kept) || !fs.existsSync(path.join(dir, 'clean.mp4'))) throw new Error("There's no footage to cut again: it hasn't been filmed, or it was cleared when its video was approved. Film it without --again.");
    track = JSON.parse(fs.readFileSync(kept, 'utf8')) as Track;
  } else {
    await answers();
    // Nothing of the last take is left to be mistaken for this one.
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    // As it is when filming starts: an edit made meanwhile is a new script.
    const script = takeHash(file);
    const silent = typeof take.sound === 'object' && take.sound.only;
    const video = silent ? null : cleanFilm(dir, fps);
    track = await record(take, {
      base: values.url,
      fps,
      density: take.density ?? densityFor(viewportOf(take), shapes),
      half: values.half,
      frame: async shoot => video?.add(await shoot()),
      failed: picture => {
        const kept = path.join(dir, 'failed.png');
        fs.writeFileSync(kept, picture);
        return kept;
      },
      heard: samples => wav(samples, path.join(dir, 'sound.wav')),
    }).catch(error => {
      video?.stop();
      throw error;
    });
    await video?.end();
    track.script = script;
    track.shapes = shapes;
    // Last, so footage with a track is footage that was finished.
    fs.writeFileSync(kept, `${JSON.stringify(track)}\n`);
    if (video) await sheet(dir, track);
  }
  if (!values.footage) for (const s of shapes) await cut(file, dir, track, s);
  console.log(`${(track.pointer.length / track.fps).toFixed(1)}s of video in ${Math.round((Date.now() - began) / 1000)}s: ${dir}/`);
  for (const p of track.problems) console.warn(`  ${p}`);
}
