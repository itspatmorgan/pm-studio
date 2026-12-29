// Makes a film in three stages, each cheap enough to change before the next: a storyboard, a rough cut, then the film.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { filmOf, inDark, inStep, takesOf } from '../edit.ts';
import type { Track } from '../lib/take.ts';
import { captionsOf, shotsOf, summaryOf, worries } from '../timeline.ts';
import { assemble, type Board, storyboard, undrawn } from './board.ts';
import { cutsSheet } from './cut.ts';
import { recordRound, scriptHash, type Stage } from './rounds.ts';
import { readEdit, scriptsOf, takeHash } from './scripts.ts';
import { startFilm } from './start.ts';
import { noted, versionSource } from './version.ts';
import { H264, SHAPES, toWeb, webSize } from './sizes.ts';
import { filmNamed, filmOfFolder, ROOT, workOf } from './workspace.ts';

const TOOLS = path.join(import.meta.dirname, '..', 'editing');
const HYPERFRAMES = path.join(TOOLS, 'node_modules', '.bin', 'hyperframes');
const CLI = path.join(import.meta.dirname, 'cli.ts');
const ROUGH_FPS = 15;

const HELP = `pnpm film <film> <stage>

  --board                a picture of each shot, with its words and length. Films nothing.
  --rough                a small, choppy cut, for its pace: ${ROUGH_FPS} frames a second, a megabyte or two
  --final                the film, at its edit's own frame rate (30 unless its root has data-fps)
  --clear                deletes its footage and the sheets to look over, once the film is done. Making it again films every take
  --captions             prints what a page says beside the film, and when, from the edit's data-caption
  --new                  starts a film: a take and an edit to fill in, for the shapes named

  --dark                 with any stage: the same film in dark, beside the light one, to look at. It isn't a version: a final one is what Export uses
  --add                  makes it the film's next version, for review: its file, its record and its view (one shape at a time)
  --note "…"             with --add: what they said about the round before, kept with it as its direction
  --as v02               keeps this round under its own name, so the ones before it stay: <shape>-board-v02.json
  --to hero-v02          also puts what it made in its prototype's hosted-media/films/, under that name: a final cut at the web's size. One shape at a time
  --shape wide,tall      only these edits (all of them unless set)
  --refilm rua,studio    film these again though their scripts haven't changed ("all" for every take)
  --url <studio>         the running studio (http://localhost:5173)

<film> is a prototype's film, such as ada/launch/films/hero, whose folder is src/prototypes/ada/launch/films/_film/hero/. It has the takes (<name>.take.ts) and an edit for each shape (${Object.keys(SHAPES).join(', ')}).
Writes to <prototype>/films/<film>/renders/ in the cutting room: <shape>-board.json and its pictures, <shape>-rough.mp4, then <shape>.mp4, each with a <name>-sheet.jpg that has a still of every second and a <name>-cuts.jpg that has every cut, up close.

pnpm film <name>.take.ts films one take by itself; add --help for how.`;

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

const trackOf = (dir: string, take: string, dark: boolean): Track | null => {
  const file = path.join(workOf(dir, dark).footage, take, 'track.json');
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Track) : null;
};

/** Whether a take has to be filmed: never filmed at this shape, changed since, or more roughly than is wanted now. */
function stale(dir: string, take: string, shape: string, fps: number, rough: boolean, dark: boolean) {
  const track = trackOf(dir, take, dark);
  const cut = path.join(workOf(dir, dark).footage, take, `${shape}.mp4`);
  if (!track || !fs.existsSync(cut) || track.fps < fps || (track.half && !rough)) return true;
  const file = path.join(dir, `${take}.take.ts`);
  // Footage from before tracks had their script's fingerprint goes by the files' dates.
  return track.script ? track.script !== takeHash(file) : scriptsOf(file).some(f => fs.statSync(f).mtimeMs > fs.statSync(cut).mtimeMs);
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
    for (const take of takesOf(readEdit(file)))
      if (!fs.existsSync(path.join(dir, `${take}.take.ts`))) throw new Error(`${here(file)} uses ${take}, which has no ${take}.take.ts.`);
  return edits;
}

/** What a cut is called after its shape: -rough-v02, -v03, -v03-dark. */
const roundName = ({ rough, dark, as }: { rough: boolean; dark: boolean; as?: string }) => `${rough ? '-rough' : ''}${as ? `-${as}` : ''}${dark ? '-dark' : ''}`;

async function make(dir: string, shapes: string[], { rough, dark, as, refilm, url }: { rough: boolean; dark: boolean; as?: string; refilm: string[]; url: string }) {
  if (!fs.existsSync(HYPERFRAMES)) throw new Error('The editing tools aren’t installed. Run pnpm install --ignore-workspace --ignore-scripts in src/modules/film/editing/.');
  const edits = editsOf(dir, shapes).map(edit => ({ ...edit, fps: rough ? ROUGH_FPS : filmOf(readEdit(edit.file)).fps }));
  const takes = new Map<string, string[]>();
  for (const { shape, file } of edits) for (const take of takesOf(readEdit(file))) takes.set(take, [...(takes.get(take) ?? []), shape]);
  for (const take of refilm) if (take !== 'all' && !takes.has(take)) throw new Error(`These edits use no take called “${take}”. They use ${[...takes.keys()].join(', ')}.`);

  await filmAll(
    [...takes].flatMap(([take, its]) => {
      const fps = Math.max(...edits.filter(e => its.includes(e.shape)).map(e => e.fps));
      if (!refilm.includes('all') && !refilm.includes(take) && !its.some(shape => stale(dir, take, shape, fps, rough, dark))) return [];
      return [{ take, args: [CLI, path.join(dir, `${take}.take.ts`), '--shape', its.join(','), '--fps', String(fps), '--url', url, ...(rough ? ['--half'] : []), ...(dark ? ['--dark'] : [])] }];
    }),
  );

  const { renders, edit: assembled } = workOf(dir, dark);
  fs.mkdirSync(renders, { recursive: true });
  for (const { shape, file, fps } of edits) {
    const html = readEdit(file);
    const used = takesOf(html);
    const tracks = Object.fromEntries(used.map(take => [take, trackOf(dir, take, dark)!]));
    const next = inStep(html, tracks);
    for (const worry of worries(html, tracks)) console.warn(`  Look at this: ${worry}`);
    fs.writeFileSync(assemble(dir, shape, dark), dark ? inDark(next) : next);
    const footage = path.join(assembled, shape, 'assets', 'footage');
    fs.mkdirSync(footage, { recursive: true });
    // The same file under two names, not a second copy.
    for (const take of used) fs.linkSync(path.join(workOf(dir, dark).footage, take, `${shape}.mp4`), path.join(footage, `${take}.mp4`));

    const at = (name: string) => path.join(renders, `${shape}${name}`);
    run(HYPERFRAMES, ['check', shape], { cwd: assembled, quiet: true });
    console.log(`Rendering ${shape}.`);
    const master = at(`-full${dark ? '-dark' : ''}.mp4`);
    run(HYPERFRAMES, ['render', shape, '-o', master, '-f', String(fps), '-q', rough ? 'draft' : 'delivery', ...(rough ? [] : ['--video-frame-format', 'png'])], { cwd: assembled, quiet: true });
    const round = roundName({ rough, dark, as });
    const film = at(`${round}.mp4`);
    if (rough) ffmpeg('-i', master, '-vf', 'scale=iw/2:ih/2', ...H264, '-preset', 'fast', '-crf', '28', film);
    else ffmpeg('-i', master, ...H264, '-preset', 'slow', '-crf', CRF, film);
    fs.rmSync(master);
    const sheet = at(`${round}-sheet.jpg`);
    ffmpeg('-i', film, '-vf', `fps=1,scale=-2:360,tile=5x${Math.ceil(filmOf(html).length / 5)}`, '-frames:v', '1', sheet);
    const cuts = at(`${round}-cuts.jpg`);
    const shots = shotsOf(html);
    await cutsSheet(film, cuts, fps, shots.slice(1).map((shot, i) => ({ label: `${shots[i].id} to ${shot.id}, ${shot.enter ?? 'a plain cut'}, ${shot.start.toFixed(1)}s`, from: shot.start, until: Math.max(shot.start, shots[i].start + shots[i].length) })));
    console.log(`${here(film)}, ${size(film)}. Look at ${path.basename(sheet)}, then every cut in ${path.basename(cuts)}.`);
  }
}

/** Puts a round in its prototype's hosted-media/films/, where a view imports it, and records what it was made from. A storyboard takes
 *  its pictures in with it. A final cut goes at the web's size, since that's all a review needs: Export works from the full one. */
function place(dir: string, made: string, stage: Stage, shape: string, name: string) {
  const { prototype } = filmOfFolder(dir);
  const folder = path.join(ROOT, 'src', 'prototypes', prototype, 'hosted-media', 'films');
  const file = path.join(folder, `${name}${path.extname(made)}`);
  fs.mkdirSync(folder, { recursive: true });
  if (made.endsWith('.json')) {
    const board = JSON.parse(fs.readFileSync(made, 'utf8')) as Board;
    for (const shot of board.shots)
      shot.picture = `data:image/jpeg;base64,${fs.readFileSync(path.join(path.dirname(made), path.basename(shot.picture))).toString('base64')}`;
    fs.writeFileSync(file, JSON.stringify(board));
  } else if (stage === 'final cut') ffmpeg('-i', made, ...toWeb(webSize(SHAPES[shape])), file);
  else fs.copyFileSync(made, file);
  recordRound(dir, name, { stage, shape, script: scriptHash(dir, shape), ...(stage === 'final cut' && { cut: path.basename(made) }) });
  console.log(`${here(file)}, ${size(file)}.`);
}

/** The visual a film's versions are: its folder's place without the _film/. */
const visualOf = (dir: string) => path.join(path.dirname(path.dirname(dir)), path.basename(dir));

/** The version after a film's newest, such as v04. */
function nextVersion(dir: string) {
  const visual = visualOf(dir);
  const taken = fs.existsSync(visual) ? fs.readdirSync(visual).map(name => Number(/^v(\d+)\.tsx$/.exec(name)?.[1] ?? 0)) : [];
  return `v${String(Math.max(0, ...taken) + 1).padStart(2, '0')}`;
}

/** Adds the version people review a round on. It's left in the running: picking it is theirs. */
function addVersion(dir: string, version: string, name: string, stage: Stage, shape: string, note?: string) {
  const visual = visualOf(dir);
  const file = path.join(visual, `${version}.tsx`);
  const { about, still, type } = summaryOf(readEdit(path.join(dir, shape, 'index.html')));
  fs.mkdirSync(visual, { recursive: true });
  if (note) keepNote(visual, version, note);
  fs.writeFileSync(file, versionSource({ name, stage, shape, about: about ?? path.basename(dir).replaceAll('-', ' '), still, type: typeIn(visual) ?? type, up: path.relative(visual, path.join(ROOT, 'src/prototypes', filmOfFolder(dir).prototype)) }), { flag: 'wx' });
  console.log(`${here(file)}. The studio gives it its permanent ID.`);
}

/** What they said about the round before this one, kept on that round's version. */
function keepNote(visual: string, version: string, note: string) {
  const before = path.join(visual, `v${String(Number(version.slice(1)) - 1).padStart(2, '0')}.tsx`);
  if (!fs.existsSync(before)) throw new Error('--note is about the round before, and there isn’t one yet.');
  fs.writeFileSync(before, noted(fs.readFileSync(before, 'utf8'), note));
  console.log(`${here(before)} has their note.`);
}

/** The visual type its other versions declare, since a visual has one. */
function typeIn(visual: string) {
  for (const name of fs.readdirSync(visual)) {
    const type = /^v\d+\.tsx$/.test(name) && /\btype:\s*'([\w-]+)'/.exec(fs.readFileSync(path.join(visual, name), 'utf8'))?.[1];
    if (type) return type;
  }
}

function clear(dir: string) {
  for (const each of [workOf(dir), workOf(dir, true)].flatMap(({ footage, edit }) => [footage, edit])) fs.rmSync(each, { recursive: true, force: true });
  // What was only to look over: sheets of stills, and storyboards drawn before they had a round's name.
  const { renders } = workOf(dir);
  const shape = `(${Object.keys(SHAPES).join('|')})`;
  const passing = new RegExp(`^${shape}.*-(sheet|cuts)\\.jpg$|^${shape}-board(-dark)?(-\\d+\\.jpg|\\.json)$`);
  if (fs.existsSync(renders)) for (const name of fs.readdirSync(renders)) if (passing.test(name)) fs.rmSync(path.join(renders, name));
  console.log('Cleared the footage and the sheets. The cuts and each round’s storyboard are kept.');
}

export async function makeFilm(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { as: { type: 'string' }, to: { type: 'string' }, shape: { type: 'string' }, board: { type: 'boolean', default: false }, rough: { type: 'boolean', default: false }, final: { type: 'boolean', default: false }, dark: { type: 'boolean', default: false }, add: { type: 'boolean', default: false }, clear: { type: 'boolean', default: false }, captions: { type: 'boolean', default: false }, new: { type: 'boolean', default: false }, note: { type: 'string' }, refilm: { type: 'string' }, url: { type: 'string', default: 'http://localhost:5173' }, help: { type: 'boolean', default: false } },
  });
  const [film] = positionals;
  if (values.help || !film) console.log(HELP);
  else if (values.new) startFilm(film, values.shape?.split(',') ?? ['screen']);
  else {
    const dir = filmNamed(film);
    const all = Object.keys(SHAPES).filter(shape => fs.existsSync(path.join(dir, shape, 'index.html')));
    if (!all.length) throw new Error(`${here(dir)}/ has no edits: a folder named ${Object.keys(SHAPES).join(', ')} with an index.html.`);
    const shapes = values.shape?.split(',') ?? all;
    for (const shape of shapes) if (!all.includes(shape)) throw new Error(`${here(dir)}/ has no ${shape} edit. It has ${all.join(', ')}.`);
    const stages = (['board', 'rough', 'final', 'clear', 'captions'] as const).filter(stage => values[stage]);
    if (stages.length !== 1) throw new Error('Name one stage: --board, --rough or --final, or --clear, --captions or --new.');
    if (values.as && (values.clear || !/^[a-z][\w-]*$/.test(values.as))) throw new Error('--as names a round, such as --board --as v02.');
    if (values.dark && (values.to || values.add)) throw new Error('A dark film isn’t a version of its own: it’s exported from the light one’s.');
    if (values.note && !values.add) throw new Error('--note goes with --add: it’s kept with the round before the one being added.');
    if (values.add) {
      if (values.as || values.to || values.clear || shapes.length !== 1) throw new Error('--add names the round itself, one shape at a time: leave out --as and --to, and name the shape with --shape.');
      values.as = nextVersion(dir);
      values.to = `${path.basename(dir)}-${values.as}`;
    }
    if (values.to) {
      if (!/^[a-z0-9][\w-]*$/.test(values.to)) throw new Error('--to is a name for the file, such as hero-v02. It goes in the film’s own prototype.');
      if (values.clear || shapes.length !== 1) throw new Error('--to puts one shape in a prototype: name it with --shape.');
    }
    const refilm = values.refilm?.split(',') ?? [];
    if (values.board) {
      const edits = editsOf(dir, shapes);
      for (const { file } of edits) for (const worry of worries(readEdit(file))) console.warn(`  Look at this: ${worry}`);
      const takes = undrawn(dir, edits, values.dark, take => refilm.includes('all') || refilm.includes(take));
      await filmAll(takes.map(take => ({ take, args: [CLI, path.join(dir, `${take}.take.ts`), '--stills', '--shape', shapes.join(','), '--url', values.url, ...(values.dark ? ['--dark'] : [])] })));
      await storyboard(dir, edits, values.dark, values.as);
    }
    else if (values.clear) clear(dir);
    else if (values.captions)
      for (const shape of shapes) {
        const html = readEdit(path.join(dir, shape, 'index.html'));
        const { about, length, still } = summaryOf(html);
        console.log(JSON.stringify({ shape, about, length, still, captions: captionsOf(html) }, null, 2));
      }
    else await make(dir, shapes, { rough: values.rough, dark: values.dark, as: values.as, refilm, url: values.url });
    if (values.to) {
      const [shape] = shapes;
      const stage: Stage = values.board ? 'storyboard' : values.rough ? 'rough cut' : 'final cut';
      const made = values.board ? `-board${values.as ? `-${values.as}` : ''}.json` : `${roundName({ rough: values.rough, dark: false, as: values.as })}.mp4`;
      place(dir, path.join(workOf(dir).renders, `${shape}${made}`), stage, shape, values.to);
      if (values.add) addVersion(dir, values.as!, values.to, stage, shape, values.note);
    }
  }
}
