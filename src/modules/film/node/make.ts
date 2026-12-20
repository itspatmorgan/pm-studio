// Makes a film in three stages, each cheap enough to change before the next: a storyboard, a rough cut, then the film. Then,
// once it's approved, puts its master away and clears what it was made from.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { moduleEnabled } from '#studio/server';
import { filmOf, inStep, takesOf } from '../edit.ts';
import type { Track } from '../take.ts';
import { storyboard, undrawn } from './board.ts';
import { SHAPES } from './cut.ts';

const FILMS = fileURLToPath(new URL('../../../../films/', import.meta.url));
const HYPERFRAMES = path.join(FILMS, 'node_modules', '.bin', 'hyperframes');
/** Where masters go when a film is approved: a folder, or a link to one that's synced somewhere with room. Git ignores it. */
const ARCHIVE = path.join(FILMS, 'archive');
/** A film on a site is pulled by every clone and published with it, and the site's host takes no file over 25 MB. */
const LIMIT = 25 * 1024 * 1024;
const ROUGH_FPS = 15;

const HELP = `node src/modules/film/node/make.ts <film> <stage>

  --board                a picture of each shot, with its words and length. Films nothing.
  --rough                a small, choppy cut, for its pace: ${ROUGH_FPS} frames a second, a megabyte or two
  --final                the film, at its edit's own frame rate (30 unless its root has data-fps)
  --approve [--still 3]  puts the master in films/archive/ and clears the footage. --still is the moment, in
                         seconds, of its picture; --picture <folder> puts a copy there.
  --place <folder>/<name>
                         copies the film and its picture to a site's hosted-media/ folder, for Media to keep

  --shape wide,tall      only these edits (all of them unless set)
  --refilm rua,studio    film these again though their scripts haven't changed ("all" for every take)
  --url <studio>         the running studio (http://localhost:5173)

films/<film>/ holds the takes (<name>.take.ts) and a HyperFrames project for each shape (${Object.keys(SHAPES).join(', ')}).
Writes to its renders/: <shape>-board.json and its pictures, <shape>-rough.mp4, then <shape>.mp4 (for the web) and
<shape>-master.mp4, each with a <name>-sheet.jpg that has a still of every second.`;

/** H.264 plays in every browser and is what the social sites ask for. `faststart` lets it play before it has all arrived. */
const H264 = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart'];
const WEB_CRF = '23';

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
  return !track || !fs.existsSync(cut) || track.fps < fps || (track.half && !rough) || fs.statSync(path.join(dir, `${take}.take.ts`)).mtimeMs > fs.statSync(cut).mtimeMs;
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

async function make(dir: string, shapes: string[], { rough, refilm, url }: { rough: boolean; refilm: string[]; url: string }) {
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

  fs.mkdirSync(path.join(dir, 'renders'), { recursive: true });
  for (const { shape, file, fps } of edits) {
    const html = fs.readFileSync(file, 'utf8');
    const used = takesOf(html);
    const next = inStep(html, Object.fromEntries(used.map(take => [take, trackOf(dir, take)!])));
    if (next !== html) fs.writeFileSync(file, next);
    const footage = path.join(dir, shape, 'assets', 'footage');
    fs.rmSync(footage, { recursive: true, force: true });
    fs.mkdirSync(footage, { recursive: true });
    // The same file under two names, not a second copy.
    for (const take of used) fs.linkSync(path.join(dir, 'out', take, `${shape}.mp4`), path.join(footage, `${take}.mp4`));

    const at = (name: string) => path.join(dir, 'renders', `${shape}${name}`);
    run(HYPERFRAMES, ['check', shape], { cwd: dir, quiet: true });
    console.log(`Rendering ${shape}.`);
    const master = at(rough ? '-rough-full.mp4' : '-master.mp4');
    run(HYPERFRAMES, ['render', shape, '-o', master, '-f', String(fps), '-q', rough ? 'draft' : 'delivery', ...(rough ? [] : ['--video-frame-format', 'png'])], { cwd: dir, quiet: true });
    const film = at(rough ? '-rough.mp4' : '.mp4');
    if (rough) ffmpeg('-i', master, '-vf', 'scale=iw/2:ih/2', ...H264, '-preset', 'fast', '-crf', '28', film);
    else ffmpeg('-i', master, ...H264, '-preset', 'slow', '-crf', WEB_CRF, film);
    if (rough) fs.rmSync(master);
    // A film has its picture once it's approved, so a new one has none.
    else fs.rmSync(at('-picture.jpg'), { force: true });
    const sheet = at(rough ? '-rough-sheet.jpg' : '-sheet.jpg');
    ffmpeg('-i', film, '-vf', `fps=1,scale=-2:360,tile=5x${Math.ceil(filmOf(html).length / 5)}`, '-frames:v', '1', sheet);
    console.log(`${here(film)}, ${size(film)}. Look at ${path.basename(sheet)}.`);
  }
}

const finished = (dir: string, shape: string, name: string) => {
  const file = path.join(dir, 'renders', `${shape}${name}`);
  if (!fs.existsSync(file)) throw new Error(`${here(file)} isn't there. Make the film with --final first.`);
  return file;
};

/** A copy that's known to be whole before anything it was made from is cleared. */
function copy(from: string, to: string) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  if (!fs.readFileSync(from).equals(fs.readFileSync(to))) throw new Error(`${to} didn't copy whole. Nothing was cleared.`);
}

function approve(dir: string, all: string[], shapes: string[], { still, picture }: { still: string; picture?: string }) {
  const film = path.basename(dir);
  const masters = shapes.map(shape => ({ shape, master: finished(dir, shape, '-master.mp4'), web: finished(dir, shape, '.mp4') }));
  for (const { shape, web } of masters) {
    const poster = path.join(dir, 'renders', `${shape}-picture.jpg`);
    ffmpeg('-ss', still, '-i', web, '-frames:v', '1', '-vf', 'scale=iw*2/3:-2', '-q:v', '4', poster);
    if (picture) copy(poster, path.join(picture, `${film}-${shape}.jpg`));
  }
  if (!fs.existsSync(ARCHIVE)) {
    console.log(`Its masters stay in ${here(path.join(dir, 'renders'))}: there's no films/archive. Make that a folder, or a link to one with room, and approve it again to put them away.`);
  } else {
    const day = new Date().toLocaleDateString('en-CA');
    for (const { shape, master } of masters) {
      const to = path.join(ARCHIVE, film, `${film} ${shape} ${day}.mp4`);
      copy(master, to);
      fs.rmSync(master);
      console.log(`${here(to)}, ${size(to)}`);
    }
  }
  // Footage can be shared by shapes, so it goes once none of them is waiting.
  const waiting = all.filter(shape => !fs.existsSync(path.join(dir, 'renders', `${shape}-picture.jpg`)));
  if (waiting.length) return console.log(`The footage stays until ${waiting.join(' and ')} is approved too.`);
  fs.rmSync(path.join(dir, 'out'), { recursive: true, force: true });
  for (const shape of all) fs.rmSync(path.join(dir, shape, 'assets', 'footage'), { recursive: true, force: true });
  console.log('Cleared the footage.');
}

function place(dir: string, shapes: string[], to: string) {
  if (!moduleEnabled('media')) throw new Error('Putting a film on a site needs Media on: a video in Git stays in every clone for good.');
  if (!path.resolve(to).startsWith(path.resolve('src') + path.sep) || !path.dirname(to).split(path.sep).includes('hosted-media')) throw new Error('Put it in a hosted-media/ folder under src/, such as src/prototypes/<person>/<site>/hosted-media/<name>.');
  const files = shapes.map(shape => ({ shape, film: finished(dir, shape, '.mp4'), poster: path.join(dir, 'renders', `${shape}-picture.jpg`) }));
  for (const { shape, film, poster } of files) {
    if (!fs.existsSync(poster)) throw new Error(`${shape} has no picture yet. Approve the film first.`);
    if (fs.statSync(film).size > LIMIT) throw new Error(`${shape} is ${size(film)}, over the 25 MB a site's host takes. Shorten it.`);
  }
  for (const { shape, film, poster } of files) {
    copy(film, `${to}-${shape}.mp4`);
    copy(poster, `${to}-${shape}.jpg`);
    console.log(`${here(`${to}-${shape}.mp4`)}, ${size(film)}`);
  }
}

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { shape: { type: 'string' }, board: { type: 'boolean', default: false }, rough: { type: 'boolean', default: false }, final: { type: 'boolean', default: false }, approve: { type: 'boolean', default: false }, picture: { type: 'string' }, place: { type: 'string' }, refilm: { type: 'string' }, url: { type: 'string', default: 'http://localhost:5173' }, still: { type: 'string', default: '3' }, help: { type: 'boolean', default: false } },
  });
  const [film] = positionals;
  if (values.help || !film) console.log(HELP);
  else {
    const dir = path.join(FILMS, film);
    const all = Object.keys(SHAPES).filter(shape => fs.existsSync(path.join(dir, shape, 'index.html')));
    if (!all.length) throw new Error(`films/${film}/ has no edits: a folder named ${Object.keys(SHAPES).join(', ')} with an index.html.`);
    const shapes = values.shape?.split(',') ?? all;
    for (const shape of shapes) if (!all.includes(shape)) throw new Error(`films/${film}/ has no ${shape} edit. It has ${all.join(', ')}.`);
    const stages = (['board', 'rough', 'final', 'approve', 'place'] as const).filter(stage => values[stage]);
    if (stages.length !== 1) throw new Error('Name one stage: --board, --rough, --final, --approve or --place.');
    const refilm = values.refilm?.split(',') ?? [];
    if (values.board) {
      const edits = editsOf(dir, shapes);
      const takes = undrawn(dir, edits, take => refilm.includes('all') || refilm.includes(take));
      await filmAll(takes.map(take => ({ take, args: [path.join(dir, `${take}.take.ts`), '--stills', '--shape', shapes.join(','), '--url', values.url] })));
      await storyboard(dir, edits);
    }
    else if (values.approve) approve(dir, all, shapes, { still: values.still, picture: values.picture });
    else if (values.place) place(dir, shapes, values.place);
    else await make(dir, shapes, { rough: values.rough, refilm, url: values.url });
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
