// Draws a film's storyboard: one picture for each shot, as the edit will show it, with its words and length. The takes are
// played but only those moments are drawn, and nothing is encoded, so it costs about a minute a take and next to no space.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { dueAt, filmOf, stillOf, stillsFrom, takesOf, unreached, withStills } from '../edit.ts';
import type { Take } from '../lib/take.ts';
import { densityFor, drawn, SHAPES } from './cut.ts';
import { launch, record, viewportOf } from './record.ts';
import { filmOfFolder, ROOT, workOf } from './workspace.ts';

/** What's beside the pictures, for whatever shows them. Times are in seconds. */
export type Board = { length: number; shots: { picture: string; at: number; length: number; words: string; about: string }[] };

/** Plays a take slowly enough to land near each moment; the pictures are drawn at full quality whatever this is. */
const FPS = 10;

type Edit = { shape: string; file: string };

const scriptOf = (dir: string, take: string) => path.join(dir, `${take}.take.ts`);

/** A take's script and those of its own files it's built from, here or in another film, so a change to any of them counts. */
export function scriptsOf(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file) || !fs.existsSync(file)) return [...seen];
  seen.add(file);
  for (const [, from] of fs.readFileSync(file, 'utf8').matchAll(/from '(\.\.?\/[^']+\.ts)'/g)) scriptsOf(path.join(path.dirname(file), from), seen);
  return [...seen];
}
/** Where a moment's picture is kept until the moment or its script changes, so new words or a new order are drawn at once. */
const keptAs = (dir: string, take: string, shape: string, moment: string) =>
  path.join(workOf(dir).footage, '.board', `${createHash('sha256').update(`${scriptsOf(scriptOf(dir, take)).map(f => fs.readFileSync(f, 'utf8')).join('\n')}\n${shape} ${moment}`).digest('hex').slice(0, 20)}.jpg`);

/** Copies an edit to where it's made, with what every edit uses in `assets/shared-copy/`: Film's cuts, and the film look and fonts of
 *  the system its `data-system` names. Copied each time, so the originals are what's edited. Answers with the copy's page. */
export function assemble(dir: string, shape: string) {
  const to = path.join(workOf(dir).edit, shape);
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(path.join(dir, shape), to, { recursive: true });
  const page = path.join(to, 'index.html');
  const shared = path.join(to, 'assets', 'shared-copy');
  fs.mkdirSync(shared, { recursive: true });
  fs.copyFileSync(path.join(import.meta.dirname, '..', 'cuts.js'), path.join(shared, 'cuts.js'));
  // What the editing tool asks of a project.
  const { place } = filmOfFolder(dir);
  fs.writeFileSync(path.join(to, 'meta.json'), JSON.stringify({ id: place.replaceAll('/', '-'), name: place }));
  const system = /<html\b[^>]*\sdata-system="([\w-]+)"/.exec(fs.readFileSync(page, 'utf8'))?.[1];
  if (system) {
    const assets = path.join(ROOT, 'src', 'systems', system, 'assets');
    const look = path.join(assets, 'film', 'look.css');
    if (!fs.existsSync(look)) throw new Error(`${system} has no look for films: src/systems/${system}/assets/film/look.css.`);
    fs.copyFileSync(look, path.join(shared, 'look.css'));
    if (fs.existsSync(path.join(assets, 'fonts'))) fs.cpSync(path.join(assets, 'fonts'), path.join(shared, 'fonts'), { recursive: true });
  }
  return page;
}

/** The takes with a picture still to be drawn. With `again`, those takes' pictures are forgotten first. */
export function undrawn(dir: string, edits: Edit[], again: (take: string) => boolean) {
  const pages = edits.map(e => ({ shape: e.shape, html: fs.readFileSync(e.file, 'utf8') }));
  return [...new Set(pages.flatMap(p => takesOf(p.html)))].filter(take => {
    const pictures = pages.flatMap(({ shape, html }) => stillsFrom(html, take).map(s => keptAs(dir, take, shape, s.moment)));
    if (again(take)) for (const picture of pictures) fs.rmSync(picture, { force: true });
    return !pictures.every(picture => fs.existsSync(picture));
  });
}

/** Plays a take and draws the moments these shapes' edits still have no picture of. */
export async function drawStills(take: Take, file: string, shapes: string[], url: string) {
  const dir = path.dirname(file);
  const name = path.basename(file, '.take.ts');
  const its = shapes.map(shape => ({ shape, html: fs.readFileSync(path.join(dir, shape, 'index.html'), 'utf8') })).filter(e => takesOf(e.html).includes(name));
  let left = its.flatMap(e => stillsFrom(e.html, name).map(s => ({ ...s, shape: e.shape }))).filter(s => !fs.existsSync(keptAs(dir, name, s.shape, s.moment)));
  if (!left.length) return;
  fs.mkdirSync(path.join(workOf(dir).footage, '.board'), { recursive: true });
  const taken: { still: (typeof left)[number]; page: Buffer; frame: number }[] = [];
  const track = await record(take, {
    base: url,
    fps: FPS,
    density: take.density ?? densityFor(viewportOf(take), its.map(e => e.shape)),
    half: false,
    async frame(shoot, ms, { marks, pointer }) {
      const due = left.filter(s => dueAt([s], ms, marks).length);
      if (!due.length) return;
      left = left.filter(s => !due.includes(s));
      const page = await shoot();
      for (const still of due) taken.push({ still, page, frame: pointer.length });
    },
  });
  for (const s of left) throw unreached(s, name, track.marks, track.pointer.length / track.fps);
  // With the camera and the pointer, which are only known once the take is over.
  for (const { shape } of its) {
    const own = taken.filter(t => t.still.shape === shape);
    const pictures = own.length ? await drawn(track, shape, own) : [];
    for (const [i, picture] of pictures.entries()) fs.writeFileSync(keptAs(dir, name, shape, own[i].still.moment), picture);
  }
  for (const problem of track.problems) console.warn(`  ${problem}`);
}

/** Moves an edit's page to a time, and answers with what it says there. A string because it runs in the page. */
const SHOW = `(t => {
  const said = [];
  for (const e of document.querySelectorAll('.clip')) {
    const at = Number(e.dataset.start);
    const on = t >= at && t < at + Number(e.dataset.duration);
    e.style.visibility = on ? 'visible' : 'hidden';
    if (on && e.innerText.trim()) said.push(e.innerText.trim().replace(/\\s+/g, ' '));
  }
  for (const line of Object.values(window.__timelines)) line.seek(t);
  return said.join(' ');
})`;

/** Draws the sheet's pictures from the stills, which are all there by now. `as` names the round, so each is kept beside the ones
 *  before it. */
export async function storyboard(dir: string, edits: Edit[], as?: string) {
  const pages = edits.map(edit => {
    const html = fs.readFileSync(edit.file, 'utf8');
    const assembled = assemble(dir, edit.shape);
    const pictures = Object.fromEntries(takesOf(html).flatMap(take => stillsFrom(html, take).map(s => [s.i, pathToFileURL(keptAs(dir, take, edit.shape, s.moment)).href])));
    return { shape: edit.shape, file: assembled, html, pictures };
  });
  const out = workOf(dir).renders;
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  try {
    for (const { shape, file, html, pictures } of pages) {
      const size = SHAPES[shape];
      const page = await browser.newPage({ viewport: size, deviceScaleFactor: 2 / 3 });
      // The editing tool makes this before an edit's own script runs.
      await page.addInitScript('window.__timelines = {}');
      const draft = path.join(path.dirname(file), 'board.html');
      fs.writeFileSync(draft, withStills(html, pictures));
      const named = `${shape}-board${as ? `-${as}` : ''}`;
      const board: Board = { length: filmOf(html).length, shots: [] };
      try {
        await page.goto(pathToFileURL(draft).href, { waitUntil: 'load' });
        await page.evaluate('document.fonts.ready');
        const clips = await page.locator('.clip').evaluateAll(all =>
          all.map(e => ({ shot: e.hasAttribute('data-shot'), at: Number(e.getAttribute('data-start')), length: Number(e.getAttribute('data-duration')), still: e.getAttribute('data-still'), about: e.getAttribute('data-about') ?? '' })),
        );
        const during = (a: { at: number; length: number }, b: { at: number; length: number }) => a.at < b.at + b.length - 0.01 && b.at < a.at + a.length - 0.01;
        // A shot is a piece of footage, or a card that's shown with none.
        const shots = clips.filter(c => c.shot || !clips.some(o => o.shot && during(o, c))).sort((a, b) => a.at - b.at);
        const its = new RegExp(`^${named}(-\\d+\\.jpg|\\.json)$`);
        for (const name of fs.readdirSync(out)) if (its.test(name)) fs.rmSync(path.join(out, name));
        for (const [n, shot] of shots.entries()) {
          const words = (await page.evaluate(`${SHOW}(${shot.at + stillOf(shot.length, shot.still)})`)) as string;
          const picture = `${named}-${n + 1}.jpg`;
          await page.screenshot({ path: path.join(out, picture), type: 'jpeg', quality: 82 });
          board.shots.push({ picture, at: shot.at, length: shot.length, words, about: shot.about });
        }
      } finally {
        fs.rmSync(draft, { force: true });
        await page.close();
      }
      fs.writeFileSync(path.join(out, `${named}.json`), `${JSON.stringify(board, null, 2)}\n`);
      console.log(`${shape}: ${board.shots.length} shots, ${board.length}s.`);
    }
  } finally {
    await browser.close();
  }
}
