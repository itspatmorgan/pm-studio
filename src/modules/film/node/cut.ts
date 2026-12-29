// Cuts a take: draws each frame again through the camera, with the pointer over it, and encodes it. The step sheet is drawn
// the same way: one still of what each step did.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from 'playwright';
import { follow, plan, whole } from '../camera.ts';
import type { Size, Track } from '../lib/take.ts';
import { launch } from './record.ts';
import { SHAPES } from './sizes.ts';

const POINTER =
  '<svg width="54" height="61" viewBox="0 0 15 17" style="overflow:visible;filter:drop-shadow(0 3px 5px rgb(0 0 0/.3))"><path d="M1 1v12.2l3.3-3 2.1 4.9 2.3-1-2.1-4.8h4.5z" fill="#111" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/></svg>';

/** Pixels for each CSS pixel that fill these shapes when the camera shows as much of the page as it can. */
export const densityFor = (viewport: Size, shapes: string[]) => Math.max(...shapes.map(s => SHAPES[s].width / whole(viewport, SHAPES[s]).width));

const FINGER = '<b style="position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;background:rgb(255 255 255/.45);box-shadow:0 0 0 1.5px rgb(255 255 255/.9),0 2px 10px rgb(0 0 0/.3)"></b>';

/** Encodes frames as they're made, so none is ever kept as a file: a minute of pictures takes gigabytes. */
export function encoder(file: string, fps: number, { crf, preset }: { crf: number; preset: string }) {
  const child = spawn(
    'ffmpeg',
    ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0,scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p', '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', file],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const done = new Promise<void>((resolve, reject) => {
    child.on('error', () => reject(new Error('Film needs ffmpeg on the PATH (brew install ffmpeg).')));
    child.on('close', code => (code ? reject(new Error(`ffmpeg stopped with ${code}.`)) : resolve()));
  });
  // Waited for at the end. A failure before then is reported there or by a full pipe, not as one nobody caught.
  done.catch(() => {});
  child.stdin.on('error', () => {});
  return {
    add: (image: Buffer) => (child.stdin.write(image) ? undefined : Promise.race([new Promise<void>(r => child.stdin.once('drain', () => r())), done])),
    end: () => (child.stdin.end(), done),
  };
}

/** What was filmed, as it was: no pointer and no camera. Good enough to be cut from, quick enough to keep up with filming. */
export const cleanFilm = (dir: string, fps: number) => encoder(path.join(dir, 'clean.mp4'), fps, { crf: 12, preset: 'veryfast' });

/** How every PNG ends: its empty last chunk, with that chunk's checksum. */
const END = Buffer.from('0000000049454e44ae426082', 'hex');

/** The frames of a film, such as clean.mp4, one after another, or only those numbered in `only` (in order, each once). PNGs: a second round of
 *  JPEG tints white. */
export async function* frames(film: string, only?: number[]): AsyncGenerator<string> {
  const pick = only ? `select='${only.map(n => `eq(n,${n})`).join('+')}',` : '';
  const child = spawn(
    'ffmpeg',
    ['-v', 'error', '-i', film, '-vf', `${pick}scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb24`, '-fps_mode', 'passthrough', '-f', 'image2pipe', '-c:v', 'png', '-compression_level', '1', '-'],
    { stdio: ['ignore', 'pipe', 'inherit'] },
  );
  let rest = Buffer.alloc(0);
  for await (const chunk of child.stdout) {
    rest = Buffer.concat([rest, chunk as Buffer]);
    for (let end = rest.indexOf(END); end !== -1; end = rest.indexOf(END)) {
      yield `data:image/png;base64,${rest.subarray(0, end + END.length).toString('base64')}`;
      rest = rest.subarray(end + END.length);
    }
  }
}

/** What's drawn in one frame: where the page is, where the pointer is, and the ring a press leaves. */
type Draw = [frame: string, x: number, y: number, size: number, seen: number, ring: [x: number, y: number, size: number, seen: number]];

/** How long a press rings for, in ms. Long enough to catch an eye that was elsewhere. */
const RING = 600;

/** Every frame of a take as this shape shows it. */
export function drawings(track: Track, out: Size): Draw[] {
  const { viewport, fps, pointer } = track;
  const time = (i: number) => (i * 1000) / fps;
  const views = follow(plan(track, out), viewport, out, pointer.map((_, i) => time(i)));
  const scale = out.width / whole(viewport, out).width;
  const shows = (state: number) => (state === 1 || (state === 0 && !track.touch) ? 1 : 0);
  let dip = 0;
  let seen = shows(pointer[0][2]);
  let pressed = { t: -Infinity, x: 0, y: 0 };
  return pointer.map(([x, y, state], i) => {
    if (state === 1 && pointer[i - 1]?.[2] !== 1) pressed = { t: time(i), x, y };
    dip += ((state === 1 ? 1 : 0) - dip) * 0.4;
    seen += (shows(state) - seen) * 0.25;
    const v = views[i];
    const k = scale * v.zoom;
    const [left, top] = [out.width / 2 - v.x * k, out.height / 2 - v.y * k];
    const age = (time(i) - pressed.t) / RING;
    const ring = track.touch || age >= 1 ? 0 : 1;
    return [`translate(${left}px,${top}px) scale(${k})`, left + x * k, top + y * k, 1 - dip * 0.16, seen, [left + pressed.x * k, top + pressed.y * k, ring && 0.35 + 0.65 * (1 - (1 - age) ** 3), ring && 1 - age ** 2]];
  });
}

/** A page that draws the frames it's given. */
async function stage(page: Page, { viewport, touch }: Track, out: Size) {
  await page.setContent(
    `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:${out.width}px;height:${out.height}px;overflow:hidden;background:#000}img,i,b.ring{position:absolute;left:0;top:0;transform-origin:0 0}b.ring{width:124px;height:124px;margin:-62px 0 0 -62px;border-radius:50%;transform-origin:50% 50%;background:rgb(255 255 255/.38);border:4px solid #fff;box-shadow:0 0 0 2px rgb(0 0 0/.55),inset 0 0 0 2px rgb(0 0 0/.35);opacity:0}</style><img width="${viewport.width}" height="${viewport.height}"><b class="ring"></b><i>${touch ? FINGER : POINTER}</i><script>
const shot = document.querySelector('img'), hand = document.querySelector('i'), ring = document.querySelector('b.ring');
window.show = async (src, frame, x, y, size, seen, [rx, ry, rsize, rseen]) => {
  const next = new Image(); next.src = src; await next.decode(); shot.src = src; await shot.decode();
  shot.style.transform = frame; hand.style.transform = \`translate(\${x}px,\${y}px) scale(\${size})\`; hand.style.opacity = seen;
  ring.style.transform = \`translate(\${rx}px,\${ry}px) scale(\${rsize})\`; ring.style.opacity = rseen;
};</script>`,
  );
  return (src: string, draw: Draw) => page.evaluate(`show(...${JSON.stringify([src, ...draw])})`);
}

export async function cut(dir: string, track: Track, shape: string) {
  const out = SHAPES[shape];
  const draws = drawings(track, out);
  const browser = await launch();
  const film = encoder(path.join(dir, `${shape}.mp4`), track.fps, { crf: 16, preset: 'slow' });
  try {
    const page = await browser.newPage({ viewport: out, deviceScaleFactor: track.half ? 0.5 : 1 });
    const show = await stage(page, track, out);
    let i = 0;
    for await (const src of frames(path.join(dir, 'clean.mp4'))) {
      await show(src, draws[i++]);
      await film.add(await page.screenshot({ type: 'jpeg', quality: 97 }));
    }
    if (i !== draws.length) throw new Error(`clean.mp4 has ${i} frames, and its track ${draws.length}. Film it again.`);
    await film.end();
  } finally {
    await browser.close();
  }
}

/** Single frames, drawn as `cut` would: what was on the page in each, and where in the take it is. */
export async function drawn(track: Track, shape: string, stills: { page: Buffer; frame: number }[]): Promise<Buffer[]> {
  const draws = drawings(track, SHAPES[shape]);
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: SHAPES[shape] });
    const show = await stage(page, track, SHAPES[shape]);
    const pictures: Buffer[] = [];
    for (const still of stills) {
      const type = still.page[0] === 0x89 ? 'png' : 'jpeg';
      await show(`data:image/${type};base64,${still.page.toString('base64')}`, draws[Math.min(still.frame, draws.length - 1)]);
      pictures.push(await page.screenshot({ type: 'jpeg', quality: 92 }));
    }
    return pictures;
  } finally {
    await browser.close();
  }
}

const escape = (s: string) => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/** One picture of the whole take: the page just after each step, with what was pressed outlined. */
export async function sheet(dir: string, track: Track) {
  const { viewport, fps } = track;
  const last = track.pointer.length - 1;
  const shown = track.steps.filter(s => s.kind !== 'look' && s.kind !== 'wide');
  const stills = shown.map((s, i) => {
    const until = shown[i + 1]?.t ?? Infinity;
    return { ...s, frame: Math.min(last, Math.round((Math.max(s.end, Math.min(s.end + 450, until - 40)) * fps) / 1000)) };
  });
  const cells = [{ label: 'Opens', frame: 0, t: 0, box: undefined, mark: undefined }, ...stills, { label: 'Ends', frame: last, t: (last * 1000) / fps, box: undefined, mark: undefined }];
  const numbers = [...new Set(cells.map(c => c.frame))].sort((a, b) => a - b);
  const pictures = new Map<number, string>();
  for await (const src of frames(path.join(dir, 'clean.mp4'), numbers)) pictures.set(numbers[pictures.size], src);
  const percent = (n: number, of: number) => `${(n / of) * 100}%`;
  const html = path.join(dir, 'sheet.html');
  fs.writeFileSync(
    html,
    `<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:1800px;padding:24px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px;font:15px system-ui;background:#fff}div{position:relative;border:1px solid #ccc}img{display:block;width:100%}i{position:absolute;outline:3px solid #d33}p{padding-top:8px}</style>${cells
      .map(
        (c, n) =>
          `<section><div><img src="${pictures.get(c.frame)}">${c.box?.width ? `<i style="left:${percent(c.box.x, viewport.width)};top:${percent(c.box.y, viewport.height)};width:${percent(c.box.width, viewport.width)};height:${percent(c.box.height, viewport.height)}"></i>` : ''}</div><p>${n}. ${c.mark ? `<b>${escape(c.mark)}.</b> ` : ''}${escape(c.label)} · ${(c.t / 1000).toFixed(1)}s</p></section>`,
      )
      .join('')}`,
  );
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1800, height: 900 } });
    await page.goto(pathToFileURL(html).href, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(dir, 'sheet.jpg'), type: 'jpeg', quality: 88, fullPage: true });
  } finally {
    await browser.close();
    fs.rmSync(html, { force: true });
  }
}

/** Every change from one shot to the next, a row each: just before it, three moments through it, and just after. A still a second misses
 *  what happens at a cut, which is where a film goes wrong. */
export async function cutsSheet(film: string, to: string, fps: number, cuts: { label: string; from: number; until: number }[]) {
  if (!cuts.length) return;
  const last = Math.floor(cuts.at(-1)!.until * fps) + fps;
  const rows = cuts.map(({ label, from, until }) => ({
    label,
    // A plain cut takes no time, so its five are the frames either side of it.
    at: (until - from > 0.05 ? [from - 0.05, from + (until - from) * 0.25, (from + until) / 2, from + (until - from) * 0.75, until + 0.05] : [-2, -1, 0, 1, 2].map(n => from + n / fps)).map(t => Math.min(last, Math.max(0, Math.round(t * fps)))),
  }));
  const numbers = [...new Set(rows.flatMap(r => r.at))].sort((a, b) => a - b);
  const pictures = new Map<number, string>();
  for await (const src of frames(film, numbers)) pictures.set(numbers[pictures.size], src);
  const html = `${to}.html`;
  fs.writeFileSync(
    html,
    `<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:2000px;padding:20px;font:17px system-ui;background:#fff}section{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:18px}p{grid-column:1/-1}img{display:block;width:100%;border:1px solid #ccc}</style>${rows
      .map(r => `<section><p>${escape(r.label)}</p>${r.at.map(n => (pictures.has(n) ? `<img src="${pictures.get(n)}">` : '<i></i>')).join('')}</section>`)
      .join('')}`,
  );
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 2000, height: 100 } });
    await page.goto(pathToFileURL(html).href, { waitUntil: 'load' });
    await page.screenshot({ path: to, type: 'jpeg', quality: 86, fullPage: true });
  } finally {
    await browser.close();
    fs.rmSync(html, { force: true });
  }
}
