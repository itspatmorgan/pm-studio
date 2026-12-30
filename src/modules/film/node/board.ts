// Draws a video's storyboard: one picture for each shot, as the edit will show it, with its words and length. The takes are
// played but only those moments are drawn, and nothing is encoded, so it costs about a minute a take and next to no space.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { dueAt, videoOf, inDark, type Still, stillOf, stillsFrom, takesOf, unreached } from '../edit.ts';
import type { Take } from '../lib/take.ts';
import { look, ran } from './compose.ts';
import { densityFor, type Drawing, drawings } from './cut.ts';
import { type AsOf, type Edit, editsIn } from './edits.ts';
import { record, viewportOf } from './record.ts';
import { captionsOf } from '../timeline.ts';
import { readEdit, scriptsOf } from './scripts.ts';
import { SHAPES } from './sizes.ts';
import { ROOT, workOf } from './workspace.ts';

/** What's beside the pictures, for whatever shows them. Times are in seconds. */
export type Board = { length: number; shots: { picture: string; at: number; length: number; words: string; about: string; caption?: string }[] };

/** Plays a take slowly enough to land near each moment; the pictures are drawn at full quality whatever this is. */
const FPS = 10;

const scriptOf = (dir: string, take: string) => path.join(dir, `${take}.take.ts`);

/** Where a moment's picture is kept until the moment or its script changes, so new words or a new order are drawn at once. */
const keptAs = (dir: string, take: string, shape: string, moment: string, dark: boolean) =>
  path.join(workOf(dir, dark).footage, '.board', `${createHash('sha256').update(`${scriptsOf(scriptOf(dir, take)).map(f => fs.readFileSync(f, 'utf8')).join('\n')}\n${shape} ${moment}`).digest('hex').slice(0, 20)}.jpg`);

/** Copies an edit to where it's made, with what every edit uses in `assets/shared-copy/`: Videos' cuts, and the video look and fonts of
 *  the system its `data-system` names. Copied each time, so the originals are what's edited. Answers with the copy's page. */
export function assemble(dir: string, edit: Pick<Edit, 'name' | 'at'>, dark = false) {
  const to = path.join(workOf(dir, dark).edit, edit.name);
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(path.join(dir, edit.at), to, { recursive: true });
  const page = path.join(to, 'index.html');
  const shared = path.join(to, 'assets', 'shared-copy');
  fs.mkdirSync(shared, { recursive: true });
  fs.copyFileSync(path.join(import.meta.dirname, '..', 'cuts.js'), path.join(shared, 'cuts.js'));
  const system = /<html\b[^>]*\sdata-system="([\w-]+)"/.exec(fs.readFileSync(page, 'utf8'))?.[1];
  if (system) {
    const assets = path.join(ROOT, 'src', 'systems', system, 'assets');
    const look = path.join(assets, 'film', 'look.css');
    if (!fs.existsSync(look)) throw new Error(`${system} has no look for videos: src/systems/${system}/assets/film/look.css.`);
    fs.copyFileSync(look, path.join(shared, 'look.css'));
    if (fs.existsSync(path.join(assets, 'fonts'))) fs.cpSync(path.join(assets, 'fonts'), path.join(shared, 'fonts'), { recursive: true });
  }
  return page;
}

/** The takes with a picture still to be drawn. With `again`, those takes' pictures are forgotten first. */
export function undrawn(dir: string, edits: Edit[], dark: boolean, again: (take: string) => boolean) {
  const pages = edits.map(e => ({ shape: e.shape, html: readEdit(e.file) }));
  return [...new Set(pages.flatMap(p => takesOf(p.html)))].filter(take => {
    const pictures = pages.flatMap(({ shape, html }) => stillsFrom(html, take).map(s => keptAs(dir, take, shape, s.moment, dark)));
    if (again(take)) for (const picture of pictures) fs.rmSync(`${picture}.json`, { force: true });
    return !pictures.every(picture => fs.existsSync(`${picture}.json`));
  });
}

/** Plays a take and takes the pictures these edits still have none of. The camera and the pointer are drawn with each on the sheet, so
 *  they're kept beside it as numbers. */
export async function drawStills(take: Take, file: string, names: string[], url: string, dark: boolean) {
  const dir = path.dirname(file);
  const name = path.basename(file, '.take.ts');
  const its = editsIn(dir).filter(e => names.includes(e.name)).map(e => ({ ...e, html: readEdit(e.file) })).filter(e => takesOf(e.html).includes(name));
  const kept = new Map<string, Still & { shape: string }>();
  for (const e of its) for (const still of stillsFrom(e.html, name)) kept.set(keptAs(dir, name, e.shape, still.moment, dark), { ...still, shape: e.shape });
  let left = [...kept].filter(([to]) => !fs.existsSync(`${to}.json`));
  if (!left.length) return;
  fs.mkdirSync(path.join(workOf(dir, dark).footage, '.board'), { recursive: true });
  const taken: { to: string; shape: string; frame: number }[] = [];
  const track = await record(take, {
    base: url,
    fps: FPS,
    density: take.density ?? densityFor(viewportOf(take), its.map(e => e.shape)),
    half: false,
    async frame(shoot, ms, { marks, pointer }) {
      const due = left.filter(([, still]) => dueAt([still], ms, marks).length);
      if (!due.length) return;
      left = left.filter(each => !due.includes(each));
      const page = await shoot();
      for (const [to, { shape }] of due) {
        fs.writeFileSync(to, page);
        taken.push({ to, shape, frame: pointer.length });
      }
    },
  });
  const [missed] = left;
  if (missed) throw unreached(missed[1], name, track.marks, track.pointer.length / track.fps);
  for (const { to, shape, frame } of taken) fs.writeFileSync(`${to}.json`, JSON.stringify(drawings(track, SHAPES[shape])[Math.min(frame, track.pointer.length - 1)]));
  for (const problem of track.problems) console.warn(`  ${problem}`);
}

/** Draws the sheet's pictures from the stills, which are all there by now. `as` names the round, so each is kept beside the ones
 *  before it. */
export async function storyboard(dir: string, edits: Edit[], dark: boolean, asOf: AsOf) {
  const out = workOf(dir).renders;
  fs.mkdirSync(out, { recursive: true });
  for (const edit of edits) {
    const { shape } = edit;
    const as = asOf(edit);
    const written = readEdit(edit.file);
    const html = dark ? inDark(written) : written;
    const folder = path.dirname(assemble(dir, edit, dark));
    const stills = Object.fromEntries(
      takesOf(html).flatMap(take =>
        stillsFrom(html, take).map(s => {
          const file = keptAs(dir, take, shape, s.moment, dark);
          return [s.i, { file, drawing: JSON.parse(fs.readFileSync(`${file}.json`, 'utf8')) as Drawing }];
        }),
      ),
    );
    const named = `${edit.name}-board${as ? `-${as}` : ''}${dark ? '-dark' : ''}`;
    const captions = captionsOf(html);
    const board: Board = { length: videoOf(html).length, shots: [] };
    const video = await look({ dir, folder, html, size: SHAPES[shape], scale: 2 / 3, footage: workOf(dir, dark).footage, tracks: {}, shape, stills });
    try {
      const clips = await video.page.locator('.clip').evaluateAll(all =>
        all.map(e => ({ shot: e.hasAttribute('data-shot'), at: Number(e.getAttribute('data-start')), length: Number(e.getAttribute('data-duration')), still: e.getAttribute('data-still'), about: e.getAttribute('data-about') ?? '' })),
      );
      const during = (a: { at: number; length: number }, b: { at: number; length: number }) => a.at < b.at + b.length - 0.01 && b.at < a.at + a.length - 0.01;
      // A shot is a piece of footage, or a card that's shown with none.
      const shots = clips.filter(c => c.shot || !clips.some(o => o.shot && during(o, c))).sort((a, b) => a.at - b.at);
      const its = new RegExp(`^${named}(-\\d+\\.jpg|\\.json)$`);
      for (const name of fs.readdirSync(out)) if (its.test(name)) fs.rmSync(path.join(out, name));
      for (const [n, shot] of shots.entries()) {
        const picture = `${named}-${n + 1}.jpg`;
        fs.writeFileSync(path.join(out, picture), await video.show(shot.at + stillOf(shot.length, shot.still)));
        const words = (await video.page.evaluate(SAID)) as string;
        board.shots.push({ picture, at: shot.at, length: shot.length, words, about: shot.about, caption: captions.find(c => c.at === shot.at)?.says });
      }
    } finally {
      await video.close();
    }
    fs.writeFileSync(path.join(out, `${named}.json`), `${JSON.stringify(board, null, 2)}\n`);
    // Every picture on one sheet, to look over at once.
    const sheet = path.join(out, `${named}-sheet.jpg`);
    await ran('ffmpeg', ['-v', 'error', '-y', '-start_number', '1', '-i', path.join(out, `${named}-%d.jpg`), '-vf', `scale=640:-2,tile=3x${Math.ceil(board.shots.length / 3)}:padding=8:color=white`, '-frames:v', '1', sheet]);
    console.log(`${edit.name}: ${board.shots.length} shots, ${board.length}s. ${path.relative(process.cwd(), sheet)}`);
  }
}

/** What's written on the frame that shows. */
const SAID = `[...document.querySelectorAll('.clip')].filter(e => e.style.visibility === 'visible' && e.innerText.trim()).map(e => e.innerText.trim().replace(/\\s+/g, ' ')).join(' ')`;
