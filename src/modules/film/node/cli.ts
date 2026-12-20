// What running a take does: node <name>.take.ts [--shape wide,square,tall] [--fps 60] [--url http://localhost:5173] [--again]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import type { Take, Track } from '../take.ts';
import { clean, cut, SHAPES, sheet } from './cut.ts';
import { record } from './record.ts';

const HELP = `node <name>.take.ts

  --shape wide,square,tall   the cuts to make (wide unless set)
  --fps 60                   frames a second
  --url <studio>             the running studio (http://localhost:5173)
  --again                    cut what was filmed last time again, without filming

Writes to out/<name>/ beside the take: the cuts, clean.mp4 (no pointer or camera), sheet.jpg and track.json.`;

export async function run(take: Take, file: string) {
  const { values } = parseArgs({
    options: { shape: { type: 'string', default: 'wide' }, fps: { type: 'string', default: '60' }, url: { type: 'string', default: 'http://localhost:5173' }, again: { type: 'boolean', default: false }, help: { type: 'boolean', default: false } },
  });
  if (values.help) return void console.log(HELP);
  if (!file.endsWith('.take.ts')) throw new Error(`${path.basename(file)} isn't named like a take: end it in .take.ts.`);
  const shapes = values.shape.split(',');
  for (const s of shapes) if (!SHAPES[s]) throw new Error(`No shape “${s}”. There are ${Object.keys(SHAPES).join(', ')}.`);
  const fps = Number(values.fps);
  if (!Number.isInteger(fps) || fps < 1 || fps > 120) throw new Error('--fps is a whole number from 1 to 120.');

  const dir = path.join(path.dirname(file), 'out', path.basename(file, '.take.ts'));
  const kept = path.join(dir, 'track.json');
  const began = Date.now();
  let track: Track;
  if (values.again) {
    if (!fs.existsSync(kept) || !fs.existsSync(path.join(dir, 'frames'))) throw new Error("There are no frames to cut again: it hasn't been filmed, or they were cleared when its film was kept. Film it without --again.");
    track = JSON.parse(fs.readFileSync(kept, 'utf8')) as Track;
  } else {
    if (!(await fetch(values.url).catch(() => null))?.ok) throw new Error(`No studio answered at ${values.url}. Start one with pnpm dev, or pass --url.`);
    track = await record(take, { base: values.url, dir, fps });
    await clean(dir, track);
    await sheet(dir, track);
  }
  for (const s of shapes) await cut(dir, track, s);
  console.log(`${(track.pointer.length / track.fps).toFixed(1)}s of film in ${Math.round((Date.now() - began) / 1000)}s: ${path.relative(process.cwd(), dir)}/`);
  for (const p of track.problems) console.warn(`  ${p}`);
}
