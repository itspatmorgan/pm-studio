// Makes a video in three stages, each cheap enough to change before the next: a storyboard, a rough cut, then the video.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { videoOf, inDark, inStep, takesOf } from '../edit.ts';
import type { Track } from '../lib/take.ts';
import { captionsOf, shotsOf, summaryOf, worries } from '../timeline.ts';
import { assemble, type Board, storyboard, undrawn } from './board.ts';
import { compose, ran } from './compose.ts';
import { cutsSheet } from './cut.ts';
import { type AsOf, type Edit, editsIn, editsOf, notesFor, visualOf } from './edits.ts';
import { dropFootage, fetchFootage, shareFootage } from './footage.ts';
import { shareFull } from './full.ts';
import { addVersion, hostCut, makeCurrent, remakeWeb, stillOf, videoFileOf } from './videos.ts';
import { readRounds, recordRound, roundsOf, scriptHash, type Stage } from './rounds.ts';
import { currentOf, versionAfter } from '../video.ts';
import { readEdit, takeHash } from './scripts.ts';
import { startVideo } from './start.ts';
import { linkOf, statusOf } from './status.ts';
import { versionSource } from './version.ts';
import { SHAPES } from './sizes.ts';
import { videoNamed, videoOfFolder, ROOT, workOf } from './workspace.ts';

const CLI = path.join(import.meta.dirname, 'cli.ts');
const ROUGH_FPS = 15;

const HELP = `pnpm film <video> <stage>

  --board                a picture of each shot, with its words and length. Films nothing.
  --rough                a small, choppy cut, for its pace: ${ROUGH_FPS} frames a second, a megabyte or two
  --final                the video, at its edit's own frame rate (30 unless its root has data-fps)
  --clear                deletes its footage, here and in the cloud, and the sheets to look over, once the video is done. Making it again films every take
  --status               where each video stands: its versions, which is current, why each was made, and its link
  --captions             prints what a page says beside the video, and when, from the edit's data-caption
  --new                  starts a video: its file, a take and an edit to fill in, for the shapes named

  --dark                 with any stage: the same video in dark, beside the light one, to look at. It isn't a version: a final one is what Export uses
  --add                  with --final: makes it the video's next version and the current one, which the thread it's in and the published studio play (one shape at a time).
                         A video with no .otio file gets each stage as a version of a visual instead
  --note "…"             with --add: why this version was made, which is the gist of what they said about the one before. For several videos
                         at once, one each, by how its name starts: --note "03: Only the tile's sounds" --note "08: Hear the guitar too"
  --current v02          makes an older version of a video the current one again. Its full version has to be on this computer
  --web                  makes the current version's web copy again from its full version, and puts the full one in the cloud if only this computer has it
  --as v02               keeps this round under its own name, so the ones before it stay: <shape>-board-v02.json
  --to hero-v02          also puts what it made in its prototype's hosted-media/videos/, under that name: a final cut at the web's size. One shape at a time
  --shape wide,tall      only these edits (all of them unless set)
  --cut 03,04            only these videos of a set, by how their names start
  --refilm rua,studio    film these again though their scripts haven't changed ("all" for every take)
  --url <studio>         the running studio (http://localhost:5173)

<video> is a prototype's video, such as ada/launch/videos/hero, whose folder is src/prototypes/ada/launch/videos/_film/hero/. It has the takes (<name>.take.ts) and an edit for each shape (${Object.keys(SHAPES).join(', ')}).
Writes to <prototype>/films/<video>/renders/ in the cutting room: <shape>-board.json and its pictures, <shape>-rough.mp4, then <shape>.mp4, each with a <name>-sheet.jpg that has a still of every second, a <name>-opening.jpg of its first three seconds, and a <name>-cuts.jpg that has every cut, up close.

pnpm film <name>.take.ts films one take by itself; add --help for how.`;

/** Can't be told from what was rendered, at under half its size, so one file does for a site and for a post. */
const CRF = 18;
/** How wide a video is on a phone, in its own pixels' worth of detail for someone looking at a sheet. */
const PHONE = 390;

const here = (file: string) => path.relative(process.cwd(), file);
const size = (file: string) => `${(fs.statSync(file).size / 1024 / 1024).toFixed(1)} MB`;

const trackOf = (dir: string, take: string, dark: boolean): Track | null => {
  const file = path.join(workOf(dir, dark).footage, take, 'track.json');
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Track) : null;
};

/** Whether a take has to be filmed: never filmed densely enough for these shapes, changed since, or more roughly than is wanted now. */
function stale(dir: string, take: string, track: Track | null, { shapes, fps, rough }: { shapes: string[]; fps: number; rough: boolean }) {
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

async function make(dir: string, wanted: Edit[], { rough, dark, asOf, refilm, url }: { rough: boolean; dark: boolean; asOf: AsOf; refilm: string[]; url: string }) {
  const edits = wanted.map(edit => ({ ...edit, html: readEdit(edit.file) })).map(edit => ({ ...edit, fps: rough ? ROUGH_FPS : videoOf(edit.html).fps }));
  const uses = new Map<string, typeof edits>();
  for (const edit of edits) for (const take of takesOf(edit.html)) uses.set(take, [...(uses.get(take) ?? []), edit]);
  for (const take of refilm) if (take !== 'all' && !uses.has(take)) throw new Error(`These edits use no take called “${take}”. They use ${[...uses.keys()].join(', ')}.`);

  const needs = new Map(
    [...uses].map(([take, its]) => [take, { shapes: [...new Set(its.map(e => e.shape))], fps: Math.max(...its.map(e => e.fps)), rough }]),
  );
  const again = (take: string) => refilm.includes('all') || refilm.includes(take);
  // Another computer may have filmed it already.
  const missing = [...needs].filter(([take, need]) => !again(take) && stale(dir, take, trackOf(dir, take, dark), need)).map(([take]) => take);
  if (missing.length && !dark) for (const take of await fetchFootage(dir, missing, (take, track) => !stale(dir, take, track, needs.get(take)!))) console.log(`Downloaded ${take}, as another computer filmed it.`);

  // An edit is made as soon as its own takes are filmed, while others still are.
  const filming = lanes(TAKES);
  const making = lanes(1);
  const filmed = new Map(
    [...needs].map(([take, { shapes, fps }]) => {
      const done = !again(take) && !stale(dir, take, trackOf(dir, take, dark), { shapes, fps, rough });
      const args = [CLI, path.join(dir, `${take}.take.ts`), '--footage', '--shape', shapes.join(','), '--fps', String(fps), '--url', url, ...(rough ? ['--half'] : []), ...(dark ? ['--dark'] : [])];
      return [take, done ? Promise.resolve() : filming(() => play({ take, args }))];
    }),
  );
  await every(edits.map(async edit => {
    await every(takesOf(edit.html).map(take => filmed.get(take)!));
    await making(() => render(dir, edit, { rough, dark, as: asOf(edit) }));
  }));
  // Every edit's, since this may have made only some of them.
  if (!dark) await shareFootage(dir, [...uses.keys()], new Set(editsIn(dir).flatMap(edit => takesOf(readEdit(edit.file)))));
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
  const video = at(`${round}.mp4`);
  const { pages, frames, loudness } = await compose(
    { dir, folder: path.dirname(page), html: next, size: SHAPES[edit.shape], scale: rough ? 0.5 : 1, footage, tracks, shape: edit.shape },
    video,
    rough ? { fps, crf: 26, preset: 'veryfast' } : { fps, crf: CRF, preset: 'slow' },
  );
  const made = Date.now();
  const sheet = at(`${round}-sheet.jpg`);
  const opening = at(`${round}-opening.jpg`);
  const cuts = at(`${round}-cuts.jpg`);
  const shots = shotsOf(html);
  await Promise.all([
    // As wide as a phone shows it, so what can't be read there can't be read here.
    ran('ffmpeg', ['-v', 'error', '-y', '-i', video, '-vf', `fps=1,scale=${PHONE}:-2,tile=5x${Math.ceil(videoOf(html).length / 5)}:padding=6:color=white`, '-frames:v', '1', sheet]),
    // What someone scrolling past sees before they decide.
    ran('ffmpeg', ['-v', 'error', '-y', '-t', '3', '-i', video, '-vf', `fps=5,scale=${PHONE}:-2,tile=5x3:padding=6:color=white`, '-frames:v', '1', opening]),
    cutsSheet(video, cuts, fps, shots.slice(1).map((shot, i) => ({ label: `${shots[i].id} to ${shot.id}, ${shot.enter ?? 'a plain cut'}, ${shot.start.toFixed(1)}s`, from: shot.start, until: Math.max(shot.start, shots[i].start + shots[i].length) }))),
  ]);
  const heard = loudness === undefined ? 'silent' : `${loudness.toFixed(0)} LUFS`;
  console.log([`${here(video)}: ${videoOf(html).length}s, ${size(video)}, ${heard}. Made in ${((made - began) / 1000).toFixed(0)}s (${pages} of ${frames} frames drawn as a page).`, ...worried.map(w => `  Look at this: ${w}`), ...tracksProblems(tracks), `  Look at ${path.basename(sheet)}, and its first three seconds in ${path.basename(opening)}${shots.length > 1 ? `, then every cut in ${path.basename(cuts)}` : ''}.`].join('\n'));
}

/** What went wrong on a page while it was filmed. Said each time its footage is used, since it's easy to miss once. */
const tracksProblems = (tracks: Record<string, Track>) => Object.entries(tracks).flatMap(([take, { problems }]) => problems.map(p => `  Look at this, in ${take}: ${p}`));

/** Puts a round in its prototype's hosted-media/videos/, where a view imports it, and records what it was made from. A storyboard takes
 *  its pictures in with it. A final cut goes at the web's size, since that's all a review needs, and its full version goes beside it. */
async function place(dir: string, made: string, stage: Stage, { shape, at, cut, name: of, file: edit }: Edit, name: string, round = name) {
  const { prototype } = videoOfFolder(dir);
  const folder = path.join(ROOT, 'src', 'prototypes', prototype, 'hosted-media', 'videos');
  const file = path.join(folder, `${name}${path.extname(made)}`);
  fs.mkdirSync(folder, { recursive: true });
  if (made.endsWith('.json')) {
    const board = JSON.parse(fs.readFileSync(made, 'utf8')) as Board;
    for (const shot of board.shots)
      shot.picture = `data:image/jpeg;base64,${fs.readFileSync(path.join(path.dirname(made), path.basename(shot.picture))).toString('base64')}`;
    fs.writeFileSync(file, JSON.stringify(board));
  } else if (stage === 'final cut') await hostCut(made, file, { shape, file: edit });
  else {
    fs.copyFileSync(made, file);
    if (file.endsWith('.mp4')) await stillOf(file, summaryOf(readEdit(edit)).still);
  }
  recordRound(dir, round, { stage, shape, ...(cut && { of }), script: scriptHash(dir, at), ...(stage === 'final cut' && { cut: path.basename(made) }) });
  if (stage === 'final cut') await shareFull(dir, round);
  console.log(`${here(file)}, ${size(file)}.`);
}

/** What an edit's next version is called. */
function nextVersion(dir: string, edit: Edit) {
  const video = videoFileOf(dir, edit);
  if (video) {
    const newest = video.video.versions.at(-1);
    // One that was only set by hand is what's being finished.
    if (newest?.finished === false) return newest.name;
    return versionAfter(roundsOf(readRounds(dir), video.name)[0]?.version);
  }
  const visual = visualOf(dir, edit);
  const taken = fs.existsSync(visual) ? fs.readdirSync(visual).filter(name => /^v\d+\.tsx$/.test(name)).sort() : [];
  return versionAfter(taken.at(-1)?.slice(0, -4));
}

/** Adds the video's next version, which is current: what the views beside it play. The one before stays in the cutting room. */
async function finish(dir: string, edit: Edit, video: NonNullable<ReturnType<typeof videoFileOf>>, version: string, made: string, { note, url }: { note?: string; url: string }) {
  await place(dir, made, 'final cut', edit, video.name, `${video.name}-${version}`);
  addVersion(video.file, { name: version, ...(note && { note }) });
  console.log(`Watch it: ${(await linkOf(video.file, url)) ?? `${here(video.file)}, once a studio is running to give it its address`}`);
}

/** Adds the version people review a round on. */
async function addView(dir: string, { shape, file: edit, cut }: Edit, visual: string, version: string, name: string, stage: Stage, { note, url }: { note?: string; url: string }) {
  const file = path.join(visual, `${version}.tsx`);
  const { about, still, type } = summaryOf(readEdit(edit));
  fs.mkdirSync(visual, { recursive: true });
  fs.writeFileSync(file, versionSource({ name, stage, shape, about: about ?? path.basename(visual).replaceAll('-', ' '), still, type: typeIn(visual) ?? type, note, made: `${videoOfFolder(dir).prototype}/${path.relative(path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype), dir).replace('_film/', '')}${cut ? ` --cut ${cut}` : ''}`, up: path.relative(visual, path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype)) }), { flag: 'wx' });
  console.log(`Watch it: ${(await linkOf(file, url)) ?? `${here(file)}, once a studio is running to give it its address`}`);
}

/** The visual type its other versions declare, since a visual has one. */
function typeIn(visual: string) {
  for (const name of fs.readdirSync(visual)) {
    const type = /^v\d+\.tsx$/.test(name) && /\btype:\s*'([\w-]+)'/.exec(fs.readFileSync(path.join(visual, name), 'utf8'))?.[1];
    if (type) return type;
  }
}

async function clear(dir: string) {
  await dropFootage(dir);
  for (const each of [workOf(dir), workOf(dir, true)].flatMap(({ footage, edit }) => [footage, edit])) fs.rmSync(each, { recursive: true, force: true });
  // What was only to look over: sheets of stills, and storyboards drawn before they had a round's name.
  const { renders } = workOf(dir);
  const name = `(${editsIn(dir).map(e => e.name).join('|')})`;
  const passing = new RegExp(`^${name}.*-(sheet|cuts|opening)\\.jpg$|^${name}-board(-dark)?(-\\d+\\.jpg|\\.json)$`);
  if (fs.existsSync(renders)) for (const file of fs.readdirSync(renders)) if (passing.test(file)) fs.rmSync(path.join(renders, file));
  console.log('Cleared the footage and the sheets. The cuts and each round’s storyboard are kept.');
}

export async function makeFilm(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { as: { type: 'string' }, to: { type: 'string' }, shape: { type: 'string' }, cut: { type: 'string' }, board: { type: 'boolean', default: false }, rough: { type: 'boolean', default: false }, final: { type: 'boolean', default: false }, dark: { type: 'boolean', default: false }, add: { type: 'boolean', default: false }, clear: { type: 'boolean', default: false }, captions: { type: 'boolean', default: false }, status: { type: 'boolean', default: false }, new: { type: 'boolean', default: false }, note: { type: 'string', multiple: true }, current: { type: 'string' }, web: { type: 'boolean', default: false }, refilm: { type: 'string' }, url: { type: 'string', default: 'http://localhost:5173' }, help: { type: 'boolean', default: false } },
  });
  const [video] = positionals;
  if (values.help || !video) console.log(HELP);
  else if (values.new) startVideo(video, values.shape?.split(',') ?? ['screen']);
  else {
    const dir = videoNamed(video);
    const edits = editsOf(dir, { shapes: values.shape?.split(','), cuts: values.cut?.split(',') });
    const stages = (['board', 'rough', 'final', 'clear', 'captions', 'status', 'current', 'web'] as const).filter(stage => values[stage]);
    if (stages.length !== 1) throw new Error('Name one stage: --board, --rough or --final, or --status, --current, --web, --clear, --captions or --new.');
    if (values.as && (values.clear || !/^[a-z][\w-]*$/.test(values.as))) throw new Error('--as names a round, such as --board --as v02.');
    if (values.dark && (values.to || values.add)) throw new Error('A dark video isn’t a version of its own: it’s exported from the light one’s.');
    if (values.note && !values.add) throw new Error('--note goes with --add: it says why the version being added was made.');
    if (values.add) {
      if (values.as || values.to || values.clear || new Set(edits.map(edit => visualOf(dir, edit))).size !== edits.length) throw new Error('--add names the round itself, one shape at a time: leave out --as and --to, and name the shape with --shape.');
      if (!values.final && edits.some(edit => videoFileOf(dir, edit))) throw new Error('This video plays live, so a storyboard or a rough cut isn’t a version of it: leave out --add, or finish it with --final --add.');
    }
    if (values.to) {
      if (!/^[a-z0-9][\w-]*$/.test(values.to)) throw new Error('--to is a name for the file, such as hero-v02. It goes in the video’s own prototype.');
      if (values.clear || edits.length !== 1) throw new Error('--to puts one shape in a prototype: name it with --shape.');
    }
    const refilm = values.refilm?.split(',') ?? [];
    const versions = new Map(values.add ? edits.map(edit => [edit.name, nextVersion(dir, edit)]) : []);
    // Said now, not once it's been filmed.
    const notes = notesFor(edits, values.note ?? []);
    const asOf: AsOf = ({ name }) => versions.get(name) ?? values.as;
    if (values.board) {
      for (const { name, file } of edits) for (const worry of worries(readEdit(file))) console.warn(`  Look at this, in ${name}: ${worry}`);
      const takes = undrawn(dir, edits, values.dark, take => refilm.includes('all') || refilm.includes(take));
      const filming = lanes(TAKES);
      await every(takes.map(take => filming(() => play({ take, args: [CLI, path.join(dir, `${take}.take.ts`), '--stills', edits.map(e => e.name).join(','), '--url', values.url, ...(values.dark ? ['--dark'] : [])] }))));
      await storyboard(dir, edits, values.dark, asOf);
    }
    else if (values.current) {
      if (edits.length !== 1) throw new Error('--current is one video’s: name it with --cut or --shape.');
      await makeCurrent(dir, edits[0]!, values.current);
      console.log(`${edits[0]!.name} plays ${values.current} everywhere now.`);
    } else if (values.web) {
      const failed: string[] = [];
      for (const edit of edits) await remakeWeb(dir, edit).then(version => console.log(`${edit.name}: made ${version}’s web copy again.`), error => failed.push((error as Error).message));
      if (failed.length) throw new Error(failed.join('\n'));
    } else if (values.status) console.log(statusOf(dir, edits, values.url));
    else if (values.clear) await clear(dir);
    else if (values.captions)
      for (const { name, file } of edits) {
        const html = readEdit(file);
        const { about, length, still } = summaryOf(html);
        console.log(JSON.stringify({ name, about, length, still, captions: captionsOf(html) }, null, 2));
      }
    else {
      await make(dir, edits, { rough: values.rough, dark: values.dark, asOf, refilm, url: values.url });
      // The current version made again, or in dark, from the script it was finished from. One that's being added is shared as it's placed.
      if (values.final && values.as)
        for (const edit of edits) {
          const found = videoFileOf(dir, edit);
          const round = `${found?.name}-${values.as}`;
          if (!found || currentOf(found.video)?.name !== values.as || readRounds(dir)[round]?.script !== scriptHash(dir, edit.at)) continue;
          if (values.dark) await shareFull(dir, round, true);
          else await remakeWeb(dir, edit);
        }
    }
    if (values.to || values.add) {
      const stage: Stage = values.board ? 'storyboard' : values.rough ? 'rough cut' : 'final cut';
      for (const edit of edits) await keep(dir, edit, stage, { as: asOf(edit), to: values.to, note: notes.get(edit.name), url: values.url });
    }
  }
}

/** Puts a round that's been made in its prototype: under the name given, or as its video's version `as`, with its view. */
export async function keep(dir: string, edit: Edit, stage: Stage, { as, to, note, url }: { as?: string; to?: string; note?: string; url: string }) {
  const made = stage === 'storyboard' ? `-board${as ? `-${as}` : ''}.json` : `${roundName({ rough: stage === 'rough cut', dark: false, as })}.mp4`;
  const video = to ? undefined : videoFileOf(dir, edit);
  if (video) return finish(dir, edit, video, as!, path.join(workOf(dir).renders, `${edit.name}${made}`), { note, url });
  const visual = visualOf(dir, edit);
  const name = to ?? `${path.basename(visual)}-${as}`;
  await place(dir, path.join(workOf(dir).renders, `${edit.name}${made}`), stage, edit, name);
  if (!to) await addView(dir, edit, visual, as!, name, stage, { note, url });
}
