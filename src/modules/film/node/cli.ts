// What running a take does: node <name>.take.ts [--shape wide,square,tall] [--fps 30] [--url http://localhost:5173] [--again]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import type { Take, Track } from '../take.ts';
import { drawStills } from './board.ts';
import { cleanFilm, cut, densityFor, SHAPES, sheet } from './cut.ts';
import { record, viewportOf } from './record.ts';

const HELP = `node <name>.take.ts

  --shape wide,square,tall   the cuts to make (wide unless set)
  --fps 30                   frames a second; 60 for fast motion, at twice the time and space
  --half                     at half its size, for a rough cut
  --url <studio>             the running studio (http://localhost:5173)
  --stills                   only the pictures a storyboard needs of it, for the edits of those shapes (make.ts --board)
  --again                    cut what was filmed last time again, without filming

Writes to out/<name>/ beside the take: the cuts, clean.mp4 (no pointer or camera), sheet.jpg and track.json.`;

export async function run(take: Take, file: string) {
  const { values } = parseArgs({
    options: { shape: { type: 'string', default: 'wide' }, fps: { type: 'string', default: '30' }, half: { type: 'boolean', default: false }, stills: { type: 'boolean', default: false }, url: { type: 'string', default: 'http://localhost:5173' }, again: { type: 'boolean', default: false }, help: { type: 'boolean', default: false } },
  });
  if (values.help) return void console.log(HELP);
  if (!file.endsWith('.take.ts')) throw new Error(`${path.basename(file)} isn't named like a take: end it in .take.ts.`);
  const shapes = values.shape.split(',');
  for (const s of shapes) if (!SHAPES[s]) throw new Error(`No shape “${s}”. There are ${Object.keys(SHAPES).join(', ')}.`);
  const fps = Number(values.fps);
  if (!Number.isInteger(fps) || fps < 1 || fps > 120) throw new Error('--fps is a whole number from 1 to 120.');

  const answers = async () => {
    if (!(await fetch(values.url).catch(() => null))?.ok) throw new Error(`No studio answered at ${values.url}. Start one with pnpm dev, or pass --url.`);
  };
  if (values.stills) {
    await answers();
    return drawStills(take, file, shapes, values.url);
  }

  const dir = path.join(path.dirname(file), 'out', path.basename(file, '.take.ts'));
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
    const film = cleanFilm(dir, fps);
    track = await record(take, {
      base: values.url,
      fps,
      density: take.density ?? densityFor(viewportOf(take), shapes),
      half: values.half,
      frame: async shoot => film.add(await shoot()),
    });
    await film.end();
    // Last, so footage with a track is footage that was finished.
    fs.writeFileSync(kept, `${JSON.stringify(track)}\n`);
    await sheet(dir, track);
  }
  for (const s of shapes) await cut(dir, track, s);
  console.log(`${(track.pointer.length / track.fps).toFixed(1)}s of film in ${Math.round((Date.now() - began) / 1000)}s: ${path.relative(process.cwd(), dir)}/`);
  for (const p of track.problems) console.warn(`  ${p}`);
}
