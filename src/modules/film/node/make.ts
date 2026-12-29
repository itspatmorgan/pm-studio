// Makes a film in three stages, each cheap enough to change before the next: a storyboard, a rough cut, then the film.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { filmOf, inDark, inStep, takesOf } from '../edit.ts';
import { FILMS_PAGE } from '../films.ts';
import type { Track } from '../lib/take.ts';
import { captionsOf, shotsOf, summaryOf, worries } from '../timeline.ts';
import { assemble, type Board, storyboard, undrawn } from './board.ts';
import { compose, ran } from './compose.ts';
import { cutsSheet } from './cut.ts';
import { type Edit, editsIn, editsOf } from './edits.ts';
import { recordRound, scriptHash, type Stage } from './rounds.ts';
import { readEdit, takeHash } from './scripts.ts';
import { startFilm } from './start.ts';
import { noted, versionSource } from './version.ts';
import { SHAPES, toWeb, webSize } from './sizes.ts';
import { filmNamed, filmOfFolder, ROOT, workOf } from './workspace.ts';

const CLI = path.join(import.meta.dirname, 'cli.ts');
const ROUGH_FPS = 15;

const HELP = `pnpm film <film> <stage>

  --board                a picture of each shot, with its words and length. Films nothing.
  --rough                a small, choppy cut, for its pace: ${ROUGH_FPS} frames a second, a megabyte or two
  --final                the film, at its edit's own frame rate (30 unless its root has data-fps)
  --clear                deletes its footage and the sheets to look over, once the film is done. Making it again films every take
  --captions             prints what a page says beside the film, and when, from the edit's data-caption
  --review               opens the film in its prototype's Films page in Studio: a set as the thread it's for, with each post's words to read and edit
  --new                  starts a film: a take and an edit to fill in, for the shapes named

  --dark                 with any stage: the same film in dark, beside the light one, to look at. It isn't a version: a final one is what Export uses
  --add                  makes it the film's next version, for review: its file, its record and its view (one shape at a time)
  --note "…"             with --add: what they said about the round before, kept with it as its direction
  --as v02               keeps this round under its own name, so the ones before it stay: <shape>-board-v02.json
  --to hero-v02          also puts what it made in its prototype's hosted-media/films/, under that name: a final cut at the web's size. One shape at a time
  --shape wide,tall      only these edits (all of them unless set)
  --cut 03,04            only these films of a set, by how their names start
  --refilm rua,studio    film these again though their scripts haven't changed ("all" for every take)
  --url <studio>         the running studio (http://localhost:5173)

<film> is a prototype's film, such as ada/launch/films/hero, whose folder is src/prototypes/ada/launch/films/_film/hero/. It has the takes (<name>.take.ts) and an edit for each shape (${Object.keys(SHAPES).join(', ')}).
Writes to <prototype>/films/<film>/renders/ in the cutting room: <shape>-board.json and its pictures, <shape>-rough.mp4, then <shape>.mp4, each with a <name>-sheet.jpg that has a still of every second and a <name>-cuts.jpg that has every cut, up close.

pnpm film <name>.take.ts films one take by itself; add --help for how.`;

/** Can't be told from what was rendered, at under half its size, so one file does for a site and for a post. */
const CRF = 18;
/** How wide a film is on a phone, in its own pixels' worth of detail for someone looking at a sheet. */
const PHONE = 390;

const here = (file: string) => path.relative(process.cwd(), file);
const size = (file: string) => `${(fs.statSync(file).size / 1024 / 1024).toFixed(1)} MB`;

const trackOf = (dir: string, take: string, dark: boolean): Track | null => {
  const file = path.join(workOf(dir, dark).footage, take, 'track.json');
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Track) : null;
};

/** Whether a take has to be filmed: never filmed densely enough for these shapes, changed since, or more roughly than is wanted now. */
function stale(dir: string, take: string, shapes: string[], fps: number, rough: boolean, dark: boolean) {
  const track = trackOf(dir, take, dark);
  if (!track?.shapes || !shapes.every(shape => track.shapes!.includes(shape)) || track.fps < fps || (track.half && !rough)) return true;
  const file = path.join(dir, `${take}.take.ts`);
  return track.script !== takeHash(file);
}

/** Films a take by itself, in its own program, so one that fails takes nothing with it. */
const play = ({ take, args }: { take: string; args: string[] }) =>
  new Promise<void>((resolve, reject) => {
    console.log(`Playing ${take}.`);
    spawn(process.execPath, args, { stdio: ['ignore', 'inherit', 'inherit'] })
      .on('error', reject)
      .on('close', code => (code ? reject(new Error(`${take} wasn't filmed.`)) : resolve()));
  });

/** Lets so many things go on at once. What's asked for later waits its turn. */
function lanes(most: number) {
  let free = most;
  const waiting: (() => void)[] = [];
  return async <T>(work: () => Promise<T>): Promise<T> => {
    if (free) free--;
    else await new Promise<void>(go => waiting.push(go));
    try {
      return await work();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else free++;
    }
  };
}
/** Takes filmed at once. Each is a browser drawing a whole page, so more than this and they only wait for each other. */
const TAKES = Math.max(2, Math.min(4, Math.floor(availableParallelism() / 3)));

/** Waits for all of it, then says what went wrong, so nothing is left running behind. */
async function every(work: Promise<unknown>[]) {
  const failed = (await Promise.allSettled(work)).filter(r => r.status === 'rejected');
  if (failed.length) throw new Error([...new Set(failed.map(f => (f.reason as Error).message))].join('\n'));
}

/** What a cut is called after its shape: -rough-v02, -v03, -v03-dark. */
const roundName = ({ rough, dark, as }: { rough: boolean; dark: boolean; as?: string }) => `${rough ? '-rough' : ''}${as ? `-${as}` : ''}${dark ? '-dark' : ''}`;

async function make(dir: string, wanted: Edit[], { rough, dark, as, refilm, url }: { rough: boolean; dark: boolean; as?: string; refilm: string[]; url: string }) {
  const edits = wanted.map(edit => ({ ...edit, html: readEdit(edit.file) })).map(edit => ({ ...edit, fps: rough ? ROUGH_FPS : filmOf(edit.html).fps }));
  const uses = new Map<string, typeof edits>();
  for (const edit of edits) for (const take of takesOf(edit.html)) uses.set(take, [...(uses.get(take) ?? []), edit]);
  for (const take of refilm) if (take !== 'all' && !uses.has(take)) throw new Error(`These edits use no take called “${take}”. They use ${[...uses.keys()].join(', ')}.`);

  // An edit is made as soon as its own takes are filmed, while others still are.
  const filming = lanes(TAKES);
  const making = lanes(1);
  const filmed = new Map(
    [...uses].map(([take, its]) => {
      const fps = Math.max(...its.map(e => e.fps));
      const shapes = [...new Set(its.map(e => e.shape))];
      const done = !refilm.includes('all') && !refilm.includes(take) && !stale(dir, take, shapes, fps, rough, dark);
      const args = [CLI, path.join(dir, `${take}.take.ts`), '--footage', '--shape', shapes.join(','), '--fps', String(fps), '--url', url, ...(rough ? ['--half'] : []), ...(dark ? ['--dark'] : [])];
      return [take, done ? Promise.resolve() : filming(() => play({ take, args }))];
    }),
  );
  await every(edits.map(async edit => {
    await every(takesOf(edit.html).map(take => filmed.get(take)!));
    await making(() => render(dir, edit, { rough, dark, as }));
  }));
}

async function render(dir: string, { html, fps, ...edit }: Edit & { html: string; fps: number }, { rough, dark, as }: { rough: boolean; dark: boolean; as?: string }) {
  const { renders, footage } = workOf(dir, dark);
  fs.mkdirSync(renders, { recursive: true });
  const began = Date.now();
  const tracks = Object.fromEntries(takesOf(html).map(take => [take, trackOf(dir, take, dark)!]));
  const next = dark ? inDark(inStep(html, tracks)) : inStep(html, tracks);
  const worried = worries(html, tracks);
  const page = assemble(dir, edit, dark);
  fs.writeFileSync(page, next);

  const at = (name: string) => path.join(renders, `${edit.name}${name}`);
  const round = roundName({ rough, dark, as });
  const film = at(`${round}.mp4`);
  const { pages, frames, loudness } = await compose(
    { dir, folder: path.dirname(page), html: next, size: SHAPES[edit.shape], scale: rough ? 0.5 : 1, footage, tracks, shape: edit.shape },
    film,
    rough ? { fps, crf: 26, preset: 'veryfast' } : { fps, crf: CRF, preset: 'slow' },
  );
  const made = Date.now();
  const sheet = at(`${round}-sheet.jpg`);
  const cuts = at(`${round}-cuts.jpg`);
  const shots = shotsOf(html);
  await Promise.all([
    // As wide as a phone shows it, so what can't be read there can't be read here.
    ran('ffmpeg', ['-v', 'error', '-y', '-i', film, '-vf', `fps=1,scale=${PHONE}:-2,tile=5x${Math.ceil(filmOf(html).length / 5)}:padding=6:color=white`, '-frames:v', '1', sheet]),
    cutsSheet(film, cuts, fps, shots.slice(1).map((shot, i) => ({ label: `${shots[i].id} to ${shot.id}, ${shot.enter ?? 'a plain cut'}, ${shot.start.toFixed(1)}s`, from: shot.start, until: Math.max(shot.start, shots[i].start + shots[i].length) }))),
  ]);
  const heard = loudness === undefined ? 'silent' : `${loudness.toFixed(0)} LUFS`;
  console.log([`${here(film)}: ${filmOf(html).length}s, ${size(film)}, ${heard}. Made in ${((made - began) / 1000).toFixed(0)}s (${pages} of ${frames} frames drawn as a page).`, ...worried.map(w => `  Look at this: ${w}`), ...tracksProblems(tracks), `  Look at ${path.basename(sheet)}${shots.length > 1 ? `, then every cut in ${path.basename(cuts)}` : ''}.`].join('\n'));
}

/** What went wrong on a page while it was filmed. Said each time its footage is used, since it's easy to miss once. */
const tracksProblems = (tracks: Record<string, Track>) => Object.entries(tracks).flatMap(([take, { problems }]) => problems.map(p => `  Look at this, in ${take}: ${p}`));

/** Puts a round in its prototype's hosted-media/films/, where a view imports it, and records what it was made from. A storyboard takes
 *  its pictures in with it. A final cut goes at the web's size, since that's all a review needs: Export works from the full one. */
async function place(dir: string, made: string, stage: Stage, shape: string, name: string) {
  const { prototype } = filmOfFolder(dir);
  const folder = path.join(ROOT, 'src', 'prototypes', prototype, 'hosted-media', 'films');
  const file = path.join(folder, `${name}${path.extname(made)}`);
  fs.mkdirSync(folder, { recursive: true });
  if (made.endsWith('.json')) {
    const board = JSON.parse(fs.readFileSync(made, 'utf8')) as Board;
    for (const shot of board.shots)
      shot.picture = `data:image/jpeg;base64,${fs.readFileSync(path.join(path.dirname(made), path.basename(shot.picture))).toString('base64')}`;
    fs.writeFileSync(file, JSON.stringify(board));
  } else if (stage === 'final cut') await ran('ffmpeg', ['-v', 'error', '-y', '-i', made, ...toWeb(webSize(SHAPES[shape])), file]);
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
  const name = `(${editsIn(dir).map(e => e.name).join('|')})`;
  const passing = new RegExp(`^${name}.*-(sheet|cuts)\\.jpg$|^${name}-board(-dark)?(-\\d+\\.jpg|\\.json)$`);
  if (fs.existsSync(renders)) for (const file of fs.readdirSync(renders)) if (passing.test(file)) fs.rmSync(path.join(renders, file));
  console.log('Cleared the footage and the sheets. The cuts and each round’s storyboard are kept.');
}

/** Opens the film where it's looked over: its prototype's Films page, in the running studio. */
function review(dir: string, edits: Edit[], studio: string) {
  const { prototype } = filmOfFolder(dir);
  const folder = path.join(ROOT, 'src/prototypes', prototype);
  const { studioId } = JSON.parse(fs.readFileSync(path.join(folder, 'meta.json'), 'utf8')) as { studioId: string };
  const url = new URL(`prototypes/${studioId}/${FILMS_PAGE}`, `${studio.replace(/\/$/, '')}/`);
  const [{ cut }] = edits;
  if (cut) url.searchParams.set('thread', path.relative(folder, dir));
  console.log(`${url}: ${cut ? 'the thread, with each post’s words to edit' : 'the film as it stands'}. It needs the studio running.`);
  if (process.platform === 'darwin' && process.stdout.isTTY) spawn('open', [url.href], { stdio: 'ignore' });
}

export async function makeFilm(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { as: { type: 'string' }, to: { type: 'string' }, shape: { type: 'string' }, cut: { type: 'string' }, review: { type: 'boolean', default: false }, board: { type: 'boolean', default: false }, rough: { type: 'boolean', default: false }, final: { type: 'boolean', default: false }, dark: { type: 'boolean', default: false }, add: { type: 'boolean', default: false }, clear: { type: 'boolean', default: false }, captions: { type: 'boolean', default: false }, new: { type: 'boolean', default: false }, note: { type: 'string' }, refilm: { type: 'string' }, url: { type: 'string', default: 'http://localhost:5173' }, help: { type: 'boolean', default: false } },
  });
  const [film] = positionals;
  if (values.help || !film) console.log(HELP);
  else if (values.new) startFilm(film, values.shape?.split(',') ?? ['screen']);
  else {
    const dir = filmNamed(film);
    const edits = editsOf(dir, { shapes: values.shape?.split(','), cuts: values.cut?.split(',') });
    const stages = (['board', 'rough', 'final', 'review', 'clear', 'captions'] as const).filter(stage => values[stage]);
    if (stages.length !== 1) throw new Error('Name one stage: --board, --rough or --final, or --review, --clear, --captions or --new.');
    if (values.as && (values.clear || !/^[a-z][\w-]*$/.test(values.as))) throw new Error('--as names a round, such as --board --as v02.');
    if (values.dark && (values.to || values.add)) throw new Error('A dark film isn’t a version of its own: it’s exported from the light one’s.');
    if (values.note && !values.add) throw new Error('--note goes with --add: it’s kept with the round before the one being added.');
    if (values.add) {
      if (values.as || values.to || values.clear || edits.length !== 1) throw new Error('--add names the round itself, one shape at a time: leave out --as and --to, and name the shape with --shape.');
      values.as = nextVersion(dir);
      values.to = `${path.basename(dir)}-${values.as}`;
    }
    if (values.to) {
      if (!/^[a-z0-9][\w-]*$/.test(values.to)) throw new Error('--to is a name for the file, such as hero-v02. It goes in the film’s own prototype.');
      if (values.clear || edits.length !== 1) throw new Error('--to puts one shape in a prototype: name it with --shape.');
      if (edits[0].cut) throw new Error('A set is reviewed together, with --review, not as versions of one visual.');
    }
    const refilm = values.refilm?.split(',') ?? [];
    if (values.board) {
      for (const { name, file } of edits) for (const worry of worries(readEdit(file))) console.warn(`  Look at this, in ${name}: ${worry}`);
      const takes = undrawn(dir, edits, values.dark, take => refilm.includes('all') || refilm.includes(take));
      const filming = lanes(TAKES);
      await every(takes.map(take => filming(() => play({ take, args: [CLI, path.join(dir, `${take}.take.ts`), '--stills', edits.map(e => e.name).join(','), '--url', values.url, ...(values.dark ? ['--dark'] : [])] }))));
      await storyboard(dir, edits, values.dark, values.as);
    }
    else if (values.clear) clear(dir);
    else if (values.review) review(dir, edits, values.url);
    else if (values.captions)
      for (const { name, file } of edits) {
        const html = readEdit(file);
        const { about, length, still } = summaryOf(html);
        console.log(JSON.stringify({ name, about, length, still, captions: captionsOf(html) }, null, 2));
      }
    else await make(dir, edits, { rough: values.rough, dark: values.dark, as: values.as, refilm, url: values.url });
    if (values.to) {
      const [{ shape }] = edits;
      const stage: Stage = values.board ? 'storyboard' : values.rough ? 'rough cut' : 'final cut';
      const made = values.board ? `-board${values.as ? `-${values.as}` : ''}.json` : `${roundName({ rough: values.rough, dark: false, as: values.as })}.mp4`;
      await place(dir, path.join(workOf(dir).renders, `${shape}${made}`), stage, shape, values.to);
      if (values.add) addVersion(dir, values.as!, values.to, stage, shape, values.note);
    }
  }
}
