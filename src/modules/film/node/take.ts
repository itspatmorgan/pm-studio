// Films one take: pnpm film <name>.take.ts [--shape wide,square,tall] [--fps 30] [--url http://localhost:5173] [--again]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { runnerImport } from 'vite';
import type { Take, Track } from '../lib/take.ts';
import { drawStills } from './board.ts';
import { cleanFilm, cut, densityFor, sheet } from './cut.ts';
import { record, viewportOf } from './record.ts';
import { takeHash } from './scripts.ts';
import { SHAPES } from './sizes.ts';
import { ROOT, workOf } from './workspace.ts';

const HELP = `pnpm film <name>.take.ts

  --shape wide,square,tall   the cuts to make (wide unless set)
  --fps 30                   frames a second; 60 for fast motion, at twice the time and space
  --half                     at half its size, for a rough cut
  --url <studio>             the running studio (http://localhost:5173)
  --dark                     in dark mode, with what the take’s own dark settings change, kept beside the light one
  --stills                   only the pictures a storyboard needs of it, for the edits of those shapes (make.ts --board)
  --again                    cut what was filmed last time again, without filming

Writes to footage/<name>/ in its film's folder in the cutting room: the cuts, clean.mp4 (no pointer or camera), sheet.jpg and track.json.`;

export async function filmTake(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { shape: { type: 'string', default: 'wide' }, fps: { type: 'string', default: '30' }, half: { type: 'boolean', default: false }, dark: { type: 'boolean', default: false }, stills: { type: 'boolean', default: false }, url: { type: 'string', default: 'http://localhost:5173' }, again: { type: 'boolean', default: false }, help: { type: 'boolean', default: false } },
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
    return drawStills(take, file, shapes, values.url, values.dark);
  }

  const dir = path.join(workOf(path.dirname(file), values.dark).footage, path.basename(file, '.take.ts'));
  const kept = path.join(dir, 'track.json');
  const began = Date.now();
  let track: Track;
  if (values.again) {
    if (!fs.existsSync(kept) || !fs.existsSync(path.join(dir, 'clean.mp4'))) throw new Error("There's no footage to cut again: it hasn't been filmed, or it was cleared when its film was approved. Film it without --again.");
    track = JSON.parse(fs.readFileSync(kept, 'utf8')) as Track;
  } else {
    await answers();
    // Nothing of the last take is left to be mistaken for this one.
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    // As it is when filming starts: an edit made meanwhile is a new script.
    const script = takeHash(file);
    const film = cleanFilm(dir, fps);
    track = await record(take, {
      base: values.url,
      fps,
      density: take.density ?? densityFor(viewportOf(take), shapes),
      half: values.half,
      frame: async shoot => film.add(await shoot()),
    });
    await film.end();
    track.script = script;
    // Last, so footage with a track is footage that was finished.
    fs.writeFileSync(kept, `${JSON.stringify(track)}\n`);
    await sheet(dir, track);
  }
  for (const s of shapes) await cut(dir, track, s);
  console.log(`${(track.pointer.length / track.fps).toFixed(1)}s of film in ${Math.round((Date.now() - began) / 1000)}s: ${dir}/`);
  for (const p of track.problems) console.warn(`  ${p}`);
}
