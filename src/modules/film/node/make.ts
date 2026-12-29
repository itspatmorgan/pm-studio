// Makes a film in three stages, each cheap enough to change before the next: a storyboard, a rough cut, then the film.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { filmOf, inStep, takesOf } from '../edit.ts';
import type { Track } from '../take.ts';
import { type Board, scriptsOf, share, storyboard, undrawn } from './board.ts';
import { SHAPES } from './cut.ts';
import { rendersOf } from './renders.ts';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const FILMS = path.join(ROOT, 'films');
const HYPERFRAMES = path.join(FILMS, 'node_modules', '.bin', 'hyperframes');
const ROUGH_FPS = 15;

const HELP = `node src/modules/film/node/make.ts <film> <stage>

  --board                a picture of each shot, with its words and length. Films nothing.
  --rough                a small, choppy cut, for its pace: ${ROUGH_FPS} frames a second, a megabyte or two
  --final                the film, at its edit's own frame rate (30 unless its root has data-fps)
  --clear                deletes its footage, once the film is done. Making it again films every take

  --as v02               keeps this storyboard or rough cut under its own name, so the rounds before it stay: <shape>-board-v02.json
  --to ada/launch/hero-v02   also puts what it made in that prototype's hosted-media/films/, under that name. One shape at a time
  --shape wide,tall      only these edits (all of them unless set)
  --refilm rua,studio    film these again though their scripts haven't changed ("all" for every take)
  --url <studio>         the running studio (http://localhost:5173)

films/<film>/ holds the takes (<name>.take.ts) and a HyperFrames project for each shape (${Object.keys(SHAPES).join(', ')}).
Writes to films/<film>/renders/ in the cutting room, or beside the takes with that off: <shape>-board.json and its pictures, <shape>-rough.mp4, then <shape>.mp4, each with a <name>-sheet.jpg that has a still of every second.`;

/** H.264 plays in every browser and is what the social sites ask for. `faststart` lets it play before it has all arrived. */
const H264 = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart'];
/** Can't be told from what was rendered, at under half its size, so one file does for a site and for a post. */
const CRF = '20';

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

/** Whether a take has to be filmed: never filmed at this shape, changed since, or more roughly than is wanted now. */
function stale(dir: string, take: string, shape: string, fps: number, rough: boolean) {
  const track = trackOf(dir, take);
  const cut = path.join(dir, 'out', take, `${shape}.mp4`);
  return !track || !fs.existsSync(cut) || track.fps < fps || (track.half && !rough) || scriptsOf(path.join(dir, `${take}.take.ts`)).some(f => fs.statSync(f).mtimeMs > fs.statSync(cut).mtimeMs);
}

/** Runs takes two at a time. More than that and they only wait for each other. */
async function filmAll(jobs: { take: string; args: string[] }[]) {
  const film = ({ take, args }: { take: string; args: string[] }) =>
    new Promise<void>((resolve, reject) => {
      console.log(`Playing ${take}.`);
      spawn(process.execPath, args, { stdio: ['ignore', 'inherit', 'inherit'] })
        .on('error', reject)
        .on('close', code => (code ? reject(new Error(`${take} wasn't filmed.`)) : resolve()));
    });
  const next = async (): Promise<void> => {
    const job = jobs.shift();
    if (job) return film(job).then(next);
  };
  // Both are let finish, so a take that failed doesn't leave the other running behind.
  const failed = (await Promise.allSettled([next(), next()])).find(r => r.status === 'rejected');
  if (failed) throw (failed as PromiseRejectedResult).reason;
}

function editsOf(dir: string, shapes: string[]) {
  const edits = shapes.map(shape => ({ shape, file: path.join(dir, shape, 'index.html') }));
  for (const { file } of edits)
    for (const take of takesOf(fs.readFileSync(file, 'utf8')))
      if (!fs.existsSync(path.join(dir, `${take}.take.ts`))) throw new Error(`${here(file)} uses ${take}, which has no ${take}.take.ts.`);
  return edits;
}

async function make(dir: string, shapes: string[], { rough, as, refilm, url }: { rough: boolean; as?: string; refilm: string[]; url: string }) {
  if (!fs.existsSync(HYPERFRAMES)) throw new Error('The editing tools aren’t installed. Run pnpm install --ignore-workspace --ignore-scripts in films/.');
  const edits = editsOf(dir, shapes).map(edit => ({ ...edit, fps: rough ? ROUGH_FPS : filmOf(fs.readFileSync(edit.file, 'utf8')).fps }));
  const takes = new Map<string, string[]>();
  for (const { shape, file } of edits) for (const take of takesOf(fs.readFileSync(file, 'utf8'))) takes.set(take, [...(takes.get(take) ?? []), shape]);
  for (const take of refilm) if (take !== 'all' && !takes.has(take)) throw new Error(`These edits use no take called “${take}”. They use ${[...takes.keys()].join(', ')}.`);

  await filmAll(
    [...takes].flatMap(([take, its]) => {
      const fps = Math.max(...edits.filter(e => its.includes(e.shape)).map(e => e.fps));
      if (!refilm.includes('all') && !refilm.includes(take) && !its.some(shape => stale(dir, take, shape, fps, rough))) return [];
      return [{ take, args: [path.join(dir, `${take}.take.ts`), '--shape', its.join(','), '--fps', String(fps), '--url', url, ...(rough ? ['--half'] : [])] }];
    }),
  );

  const renders = rendersOf(dir);
  fs.mkdirSync(renders, { recursive: true });
  for (const { shape, file, fps } of edits) {
    const html = fs.readFileSync(file, 'utf8');
    const used = takesOf(html);
    const next = inStep(html, Object.fromEntries(used.map(take => [take, trackOf(dir, take)!])));
    if (next !== html) fs.writeFileSync(file, next);
    share(file);
    const footage = path.join(dir, shape, 'assets', 'footage');
    fs.rmSync(footage, { recursive: true, force: true });
    fs.mkdirSync(footage, { recursive: true });
    // The same file under two names, not a second copy.
    for (const take of used) fs.linkSync(path.join(dir, 'out', take, `${shape}.mp4`), path.join(footage, `${take}.mp4`));

    const at = (name: string) => path.join(renders, `${shape}${name}`);
    run(HYPERFRAMES, ['check', shape], { cwd: dir, quiet: true });
    console.log(`Rendering ${shape}.`);
    const master = at('-full.mp4');
    run(HYPERFRAMES, ['render', shape, '-o', master, '-f', String(fps), '-q', rough ? 'draft' : 'delivery', ...(rough ? [] : ['--video-frame-format', 'png'])], { cwd: dir, quiet: true });
    const round = `-rough${as ? `-${as}` : ''}`;
    const film = at(rough ? `${round}.mp4` : '.mp4');
    if (rough) ffmpeg('-i', master, '-vf', 'scale=iw/2:ih/2', ...H264, '-preset', 'fast', '-crf', '28', film);
    else ffmpeg('-i', master, ...H264, '-preset', 'slow', '-crf', CRF, film);
    fs.rmSync(master);
    const sheet = at(rough ? `${round}-sheet.jpg` : '-sheet.jpg');
    ffmpeg('-i', film, '-vf', `fps=1,scale=-2:360,tile=5x${Math.ceil(filmOf(html).length / 5)}`, '-frames:v', '1', sheet);
    console.log(`${here(film)}, ${size(film)}. Look at ${path.basename(sheet)}.`);
  }
}

const TO = /^([a-z0-9][\w-]*\/[a-z0-9][\w-]*)\/([a-z0-9][\w-]*)$/;

/** Puts a cut or a storyboard in a prototype's hosted-media/films/, where a view imports it. A storyboard takes its pictures in with it. */
function place(made: string, to: string) {
  const [, prototype, name] = TO.exec(to)!;
  const folder = path.join(ROOT, 'src', 'prototypes', prototype, 'hosted-media', 'films');
  const file = path.join(folder, `${name}${path.extname(made)}`);
  fs.mkdirSync(folder, { recursive: true });
  if (made.endsWith('.json')) {
    const board = JSON.parse(fs.readFileSync(made, 'utf8')) as Board;
    for (const shot of board.shots)
      shot.picture = `data:image/jpeg;base64,${fs.readFileSync(path.join(path.dirname(made), path.basename(shot.picture))).toString('base64')}`;
    fs.writeFileSync(file, JSON.stringify(board));
  } else fs.copyFileSync(made, file);
  console.log(`${here(file)}, ${size(file)}.`);
}

function clear(dir: string, shapes: string[]) {
  fs.rmSync(path.join(dir, 'out'), { recursive: true, force: true });
  for (const shape of shapes) fs.rmSync(path.join(dir, shape, 'assets', 'footage'), { recursive: true, force: true });
  console.log('Cleared the footage. The cuts are kept.');
}

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { as: { type: 'string' }, to: { type: 'string' }, shape: { type: 'string' }, board: { type: 'boolean', default: false }, rough: { type: 'boolean', default: false }, final: { type: 'boolean', default: false }, clear: { type: 'boolean', default: false }, refilm: { type: 'string' }, url: { type: 'string', default: 'http://localhost:5173' }, help: { type: 'boolean', default: false } },
  });
  const [film] = positionals;
  if (values.help || !film) console.log(HELP);
  else {
    const dir = path.join(FILMS, film);
    const all = Object.keys(SHAPES).filter(shape => fs.existsSync(path.join(dir, shape, 'index.html')));
    if (!all.length) throw new Error(`films/${film}/ has no edits: a folder named ${Object.keys(SHAPES).join(', ')} with an index.html.`);
    const shapes = values.shape?.split(',') ?? all;
    for (const shape of shapes) if (!all.includes(shape)) throw new Error(`films/${film}/ has no ${shape} edit. It has ${all.join(', ')}.`);
    const stages = (['board', 'rough', 'final', 'clear'] as const).filter(stage => values[stage]);
    if (stages.length !== 1) throw new Error('Name one stage: --board, --rough, --final or --clear.');
    if (values.as && !((values.board || values.rough) && /^[a-z][\w-]*$/.test(values.as))) throw new Error('--as names a storyboard or a rough cut, such as --board --as v02.');
    if (values.to) {
      if (!TO.test(values.to)) throw new Error('--to names a prototype and a file, such as ada/launch/hero-v02.');
      if (!fs.existsSync(path.join(ROOT, 'src', 'prototypes', TO.exec(values.to)![1], 'meta.json'))) throw new Error(`There's no prototype at ${TO.exec(values.to)![1]}.`);
      if (values.clear || shapes.length !== 1) throw new Error('--to puts one shape in a prototype: name it with --shape.');
    }
    const refilm = values.refilm?.split(',') ?? [];
    if (values.board) {
      const edits = editsOf(dir, shapes);
      const takes = undrawn(dir, edits, take => refilm.includes('all') || refilm.includes(take));
      await filmAll(takes.map(take => ({ take, args: [path.join(dir, `${take}.take.ts`), '--stills', '--shape', shapes.join(','), '--url', values.url] })));
      await storyboard(dir, edits, values.as);
    }
    else if (values.clear) clear(dir, all);
    else await make(dir, shapes, { rough: values.rough, as: values.as, refilm, url: values.url });
    const round = values.as ? `-${values.as}` : '';
    if (values.to) place(path.join(rendersOf(dir), `${shapes[0]}${values.board ? `-board${round}.json` : values.rough ? `-rough${round}.mp4` : '.mp4'}`), values.to);
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
