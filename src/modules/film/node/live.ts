// Plays an edit live for a local studio, straight from its script: nothing is rendered. The page is live.js, which asks here for the
// edit as it's set now and draws it with the compositor that makes the video, from small copies of the footage.
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { type Dials, isStretch, settingOf, setTo } from '../dials.ts';
import { videoOf, inStep, onCanvas, sourcesOf, tagOf, takesOf } from '../edit.ts';
import type { Peaks, Shown } from '../video.ts';
import type { Track } from '../lib/take.ts';
import { type Heard, loudnessOf, shotsOf, soundsOf, trimsOf } from '../timeline.ts';
import { answering, fileAt, fromHere, placesOf } from './assets.ts';
import { mix, ran } from './compose.ts';
import { canFetch, fetchFootage, listedAt } from './footage.ts';
import { fullVersion, makeCurrent, videoFileOf } from './videos.ts';
import { dialsOf, readEdit, takeHash } from './scripts.ts';
import { SHAPES } from './sizes.ts';
import { videoOfFolder, ROOT, workOf } from './workspace.ts';

const FILM = path.join(import.meta.dirname, '..');
const PAGE = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden;background:#000}</style><script src="compositor.js"></script><script src="live.js"></script>`;
/** As wide as a video is watched while it's worked on. Full-size footage can't be read as fast as it plays. */
const WIDE = 1280;

/** Something to tell whoever's watching: a cut that can't be played as it's set, or footage that isn't here. */
class Said extends Error {}

/** Says a video's folder once what could be downloaded of its footage has been. */
export const arrivals = new EventEmitter().setMaxListeners(0);
/** Whether each download asked for is still under way, by what was asked for and what the cloud had then. */
const downloads = new Map<string, boolean>();
/** Whether footage is on its way. `current` takes only what was filmed from the scripts as they are. */
function coming(dir: string, takes: string[], current = false) {
  if (!canFetch(dir, takes)) return false;
  const scripts = new Map(takes.map(take => [take, takeHash(path.join(dir, `${take}.take.ts`))]));
  const key = JSON.stringify([dir, current, listedAt(dir), ...scripts]);
  if (!downloads.has(key)) {
    downloads.set(key, true);
    void fetchFootage(dir, takes, (take, track) => !current || track.script === scripts.get(take)).then(came => {
      downloads.set(key, false);
      if (came.length || !current) arrivals.emit('footage', dir);
    });
  }
  return downloads.get(key)!;
}

const copying = new Map<string, Promise<string>>();
/** A small copy of a take's footage, with every frame of it, made again when the take has been filmed again. */
async function smallCopy(folder: string): Promise<string> {
  const from = path.join(folder, 'clean.mp4');
  const to = path.join(folder, 'small.mp4');
  if (fs.existsSync(to) && fs.statSync(to).mtimeMs > fs.statSync(from).mtimeMs) return to;
  const making =
    copying.get(folder) ??
    (async () => {
      const part = path.join(folder, `.small-${process.pid}.mp4`);
      await ran('ffmpeg', ['-v', 'error', '-y', '-i', from, '-vf', `scale=${WIDE}:-2`, '-fps_mode', 'passthrough', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-bf', '0', '-g', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an', part]);
      fs.renameSync(part, to);
      return to;
    })().finally(() => copying.delete(folder));
  copying.set(folder, making);
  return making;
}

/** What an edit is played from as it's set: `asked`, or what's in its files. */
function cutOf(dir: string, file: string, asked?: Dials) {
  const own = dialsOf(file);
  // Only how they're set is taken from what was asked.
  const dials = own && asked ? setTo(own, settingOf(asked)) : own;
  const raw = readEdit(file, dials);
  const { footage } = workOf(dir);
  const tracks: Record<string, Track> = {};
  const trackIn = (take: string) => path.join(footage, take, 'track.json');
  const missing = takesOf(raw).filter(take => !fs.existsSync(trackIn(take)));
  if (missing.length) throw new Said(coming(dir, missing) ? 'Its footage is being downloaded.' : `“${missing[0]}” hasn’t been filmed on this computer.`);
  for (const take of takesOf(raw)) tracks[take] = JSON.parse(fs.readFileSync(trackIn(take), 'utf8')) as Track;
  // Filmed again on another computer since: what's here plays until that arrives.
  const older = Object.keys(tracks).filter(take => tracks[take]!.script !== takeHash(path.join(dir, `${take}.take.ts`)));
  if (older.length) coming(dir, older, true);
  const shots = shotsOf(raw).map(({ id }) => id);
  for (const dial of Object.values(dials ?? {})) if (isStretch(dial) && dial.in && !shots.includes(dial.in)) throw new Said(`“${dial.label}” is in ${dial.in}, which isn’t a shot. The shots are ${shots.join(', ')}.`);
  return { dials, saved: own, tracks, footage, html: inStep(raw, tracks) };
}

/** The recording a sound plays: a take's own, or a file of its prototype's. */
function recordingOf(dir: string, folder: string, footage: string, src: string) {
  const take = /^assets\/footage\/([\w-]+)\.wav$/.exec(src)?.[1];
  return take ? path.join(footage, take, 'sound.wav') : fileAt(placesOf(dir), folder, src);
}

/** How long a recording is, from what a WAV says of itself. Any other kind is taken to last. */
function lengthOf(recording: string | undefined) {
  if (!recording?.endsWith('.wav') || !fs.existsSync(recording)) return Number.POSITIVE_INFINITY;
  const file = fs.openSync(recording, 'r');
  const start = Buffer.alloc(32);
  fs.readSync(file, start, 0, 32, 0);
  fs.closeSync(file);
  const each = start.toString('latin1', 12, 16) === 'fmt ' ? start.readUInt32LE(28) : 0;
  return each ? fs.statSync(recording).size / each : Number.POSITIVE_INFINITY;
}

/** What plays when, from an edit in step with its takes: each shot, and each sound. `file` is as the edit's written. */
function clipsOf({ dir, folder, file, footage, html, tracks, heard, dials }: { dials?: Dials; dir: string; folder: string; file: string; footage: string; html: string; tracks: Record<string, Track>; heard: Heard[] }): Shown[] {
  const trims = trimsOf(fs.readFileSync(file, 'utf8'));
  const pictures = shotsOf(html).flatMap(({ id, start, length, tag }): Shown[] => {
    const about = tagOf.attribute(tag, 'data-about');
    const shot = { id, kind: 'Video' as const, at: start, length, about, trims: trims[id]?.dial, called: tagOf.attribute(tag, 'data-name') ?? (trims[id]?.whole ? dials?.[trims[id].dial]?.label : undefined) };
    const take = tagOf.takeOf(tag);
    if (take) return [{ ...shot, name: take, file: `${take}/clean.mp4`, from: Number(tagOf.attribute(tag, 'data-media-start') ?? 0), strip: stripOf(path.join(footage, take), tracks[take]!) }];
    const src = tagOf.attribute(tag, 'src');
    return [{ ...shot, name: src ? path.basename(src, path.extname(src)) : id, file: src ?? '', from: 0, picture: src }];
  });
  const sounds = heard.map(({ name: called, shot, src, at, from, seconds }): Shown => {
    const name = path.basename(src, path.extname(src));
    const recording = recordingOf(dir, folder, footage, src);
    return { name, called: called ?? pictures.find(({ id }) => id && id === shot)?.called, kind: 'Audio', file: src.startsWith('assets/footage/') ? `${name}/sound.wav` : src, from, at, length: Math.min(seconds, lengthOf(recording) - from), peaks: recording && fs.existsSync(recording) ? `peaks/${drawn(recording)}.json` : undefined };
  });
  return [...pictures, ...sounds];
}

const KEPT = path.join(ROOT, 'node_modules/.cache/studio-film/live');
/** What the timeline draws clips with, by a key that changes when the recording does: only what an edit has named can be asked for. */
const drawings = new Map<string, { from: string; every?: number; count?: number }>();
function drawn(from: string, how: { every: number; count: number } | Record<string, never> = {}) {
  const key = createHash('sha256').update(JSON.stringify([from, fs.statSync(from).mtimeMs, how])).digest('hex').slice(0, 20);
  drawings.set(key, { from, ...how });
  return key;
}
function stripOf(folder: string, track: Track): Shown['strip'] {
  const seconds = track.pointer.length / track.fps;
  const every = Math.max(0.5, seconds / 60);
  const count = Math.max(1, Math.floor(seconds / every));
  return { src: `strip/${drawn(path.join(folder, 'clean.mp4'), { every, count })}.jpg`, every, count };
}
const making = new Map<string, Promise<void>>();
/** Makes a file the first time it's asked for. */
async function once(to: string, make: (part: string) => Promise<void>) {
  if (fs.existsSync(to)) return to;
  const part = path.join(path.dirname(to), `.${process.pid}-${path.basename(to)}`);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (!making.has(to)) making.set(to, make(part).then(() => fs.renameSync(part, to)).finally(() => making.delete(to)));
  await making.get(to);
  return to;
}
const PICTURE = '160:90';
const strip = (key: string) => {
  const { from, every, count } = drawings.get(key)!;
  return once(path.join(KEPT, `${key}.jpg`), async part => {
    const small = await smallCopy(path.dirname(from));
    await ran('ffmpeg', ['-v', 'error', '-y', '-i', small, '-vf', `fps=1/${every}:round=down:start_time=0,scale=${PICTURE}:force_original_aspect_ratio=increase,crop=${PICTURE},tile=${count}x1`, '-frames:v', '1', '-q:v', '5', '-f', 'image2', part]);
  });
};
const RATE = 50;
const peaks = (key: string) =>
  once(path.join(KEPT, `${key}.json`), async part => {
    const raw = `${part}.raw`;
    await ran('ffmpeg', ['-v', 'error', '-y', '-i', drawings.get(key)!.from, '-ac', '1', '-ar', '8000', '-f', 's16le', raw]);
    const bytes = fs.readFileSync(raw);
    fs.rmSync(raw);
    const heights: number[] = [];
    for (let at = 0; at + 1 < bytes.length; at += 2) {
      const i = Math.floor(at / 2 / (8000 / RATE));
      heights[i] = Math.max(heights[i] ?? 0, Math.abs(bytes.readInt16LE(at)));
    }
    const most = heights.reduce((a, b) => Math.max(a, b), 1);
    fs.writeFileSync(part, JSON.stringify({ rate: RATE, loud: heights.map(height => Math.round((height / most) * 100)) } satisfies Peaks));
  });

type Mixing = { dir: string; folder: string; footage: string; html: string; sounds: Heard[]; length: number };
const sounds = new Map<string, Mixing>();
const mixing = new Map<string, Promise<string>>();
/** A video's sound as it's set, mixed once for each way it can sound. */
function soundFor(key: string) {
  const { sounds: heard, length, ...scene } = sounds.get(key)!;
  const file = path.join(KEPT, `${key}.wav`);
  if (!mixing.has(key))
    mixing.set(
      key,
      (async () => {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await mix(scene, heard, length, file);
        // One for each way it's been set adds up. The last few are what someone goes back to.
        const kept = fs.readdirSync(KEPT).filter(name => /^[0-9a-f]{20}\.wav$/.test(name)).map(name => path.join(KEPT, name));
        for (const old of kept.map(each => ({ each, at: fs.statSync(each).mtimeMs })).sort((a, b) => b.at - a.at).slice(40)) fs.rmSync(old.each, { force: true });
        return file;
      })(),
    );
  return mixing.get(key)!.catch(error => (mixing.delete(key), Promise.reject(error)));
}

/** What's in an edit's `assets/shared-copy/` (board.ts, assemble), from where it's copied. */
function shared(html: string, name: string) {
  if (name === 'cuts.js') return path.join(FILM, 'cuts.js');
  const system = /<html\b[^>]*\sdata-system="([\w-]+)"/.exec(html)?.[1];
  const assets = system && path.join(ROOT, 'src', 'systems', system, 'assets');
  const file = assets && path.join(assets, name === 'look.css' ? 'film/look.css' : name);
  return file && (name === 'look.css' || file.startsWith(path.join(assets, 'fonts') + path.sep)) && fs.existsSync(file) ? file : undefined;
}

const read = async (request: IncomingMessage) => {
  let body = '';
  for await (const piece of request) if ((body += piece).length > 100_000) throw new Said('That’s too much to set at once.');
  return body;
};

/** An edit's folder, the video it's in, its shape and the file wanted, from an address in the studio such as
 *  /prototypes/ada/launch/videos/_film/hero/wide/cut.json. */
export function liveEdit(address: string) {
  const [, inside, shape, rest] = /^\/(prototypes\/(?:[\w.-]+\/)+?_film\/(?:[\w-]+\/)+?)(wide|screen|square|tall)\/(.*)$/.exec(address) ?? [];
  if (!inside || inside.includes('..')) return;
  const folder = path.join(ROOT, 'src', inside, shape!);
  if (!fs.existsSync(path.join(folder, 'index.html'))) return;
  const dir = path.join(ROOT, 'src', /^.*?\/_film\/[\w-]+/.exec(inside)![0]);
  return { folder, dir, shape: shape!, rest: rest! };
}

/** An edit's finished video: the current version's full one, or its web copy where that can't be had. */
async function finishedOf(dir: string, folder: string) {
  const video = videoFileOf(dir, { at: path.relative(dir, folder) });
  if (!video) return;
  const copy = path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype, 'hosted-media/videos', `${video.name}.mp4`);
  const full = await fullVersion(dir, video).catch(error => void console.warn((error as Error).message));
  return full ?? (fs.existsSync(copy) ? copy : undefined);
}

/** A video, or the part of it that's asked for, which is how a browser moves around in one. */
function sendVideo(file: string, request: IncomingMessage, response: ServerResponse) {
  const { size } = fs.statSync(file);
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '') ?? [];
  const start = Number(from ?? 0);
  const end = Math.min(to ? Number(to) : size - 1, size - 1);
  if (start > end) return void response.writeHead(416, { 'content-range': `bytes */${size}` }).end();
  response.writeHead(from ? 206 : 200, { 'content-type': 'video/mp4', 'content-length': end - start + 1, 'accept-ranges': 'bytes', 'cache-control': 'no-store', ...(from && { 'content-range': `bytes ${start}-${end}/${size}` }) });
  fs.createReadStream(file, { start, end }).on('error', () => response.destroy()).pipe(response);
}

/** Answers for one edit. `changes` keeps the connection, and is told when the edit's files change. */
export async function answerLive({ folder, dir, shape, rest }: NonNullable<ReturnType<typeof liveEdit>>, request: IncomingMessage, response: ServerResponse) {
  const send = (body: string | Buffer, type: string, status = 200) => void response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' }).end(body);
  const file = path.join(folder, 'index.html');
  if (rest === '') return send(PAGE, 'text/html');
  if (rest === 'dials.json' && request.method === 'POST') {
    // Only a page of the studio's own may ask, and only for how the dials it already has are set.
    if (request.headers['sec-fetch-site'] !== 'same-origin') return send('', 'text/plain', 403);
    const own = dialsOf(file);
    if (!own) return send('', 'text/plain', 404);
    const set = setTo(own, settingOf(JSON.parse(await read(request)) as Dials));
    const to = path.join(folder, 'dials.json');
    // One dial to a line, as it's written by hand. Whole or not at all, since the video is read from it as it's saved.
    fs.writeFileSync(`${to}.part`, `{\n${Object.entries(set).map(([name, dial]) => `  ${JSON.stringify(name)}: ${JSON.stringify(dial)}`).join(',\n')}\n}\n`);
    fs.renameSync(`${to}.part`, to);
    return send('{}', 'application/json');
  }
  if (rest === 'current' && request.method === 'POST') {
    if (request.headers['sec-fetch-site'] !== 'same-origin') return send('', 'text/plain', 403);
    try {
      await makeCurrent(dir, { at: path.relative(dir, folder), shape, file }, (JSON.parse(await read(request)) as { version: string }).version);
      return send('{}', 'application/json');
    } catch (error) {
      return send(JSON.stringify({ error: (error as Error).message }), 'application/json', 422);
    }
  }
  const [, named] = /^(finished|v\d+)\.mp4$/.exec(rest) ?? [];
  if (named) {
    const video = videoFileOf(dir, { at: path.relative(dir, folder) });
    const finished = named === 'finished' ? await finishedOf(dir, folder) : video && (await fullVersion(dir, video, named).catch(() => undefined));
    if (!finished) return send('', 'text/plain', 404);
    return sendVideo(finished, request, response);
  }
  if (rest === 'compositor.js' || rest === 'live.js') return send(fs.readFileSync(path.join(FILM, rest)), 'text/javascript');
  try {
    if (rest === 'cut.json') {
      const asked = request.method === 'POST' ? (JSON.parse(await read(request)) as Dials) : undefined;
      const { html, dials, saved, tracks, footage } = cutOf(dir, file, asked);
      const { length } = videoOf(html);
      const heard = soundsOf(html, tracks);
      const loud = loudnessOf(html);
      const key = heard.length ? createHash('sha256').update(JSON.stringify([dir, heard, length, loud])).digest('hex').slice(0, 20) : undefined;
      if (key) sounds.set(key, { dir, folder, footage, html, sounds: heard, length });
      const shots = Object.fromEntries(sourcesOf(html).map(({ i, take, from }) => [i, { take, from }]));
      return send(JSON.stringify({ html: onCanvas(fromHere(html)), dials, saved, shots, clips: clipsOf({ dir, folder, file, footage, html, tracks, heard, dials }), length, sound: key && `sound/${key}.wav` }), 'application/json');
    }
    const key = /^sound\/([0-9a-f]{20})\.wav$/.exec(rest)?.[1];
    if (key && sounds.has(key)) return send(await fs.promises.readFile(await soundFor(key)), 'audio/wav');
    const [, wanted, drawing] = /^(strip|peaks)\/([0-9a-f]{20})\.(?:jpg|json)$/.exec(rest) ?? [];
    if (drawing && drawings.has(drawing)) {
      // Its key changes when it does, so it's never asked for twice.
      const kept = await (wanted === 'strip' ? strip : peaks)(drawing);
      response.writeHead(200, { 'content-type': wanted === 'strip' ? 'image/jpeg' : 'application/json', 'cache-control': 'private, max-age=31536000, immutable' });
      return void response.end(await fs.promises.readFile(kept));
    }
    const { html, tracks, footage } = cutOf(dir, file);
    const name = /^assets\/shared-copy\/(.+)$/.exec(rest)?.[1];
    const copied = name && shared(html, path.normalize(name));
    if (copied) return send(fs.readFileSync(copied), copied.endsWith('.js') ? 'text/javascript' : copied.endsWith('.css') ? 'text/css' : 'font/woff2');
    const answer = answering({ dir, folder, html, size: SHAPES[shape]!, tracks, video: take => smallCopy(path.join(footage, take)) });
    if (!(await answer(rest, response))) send('', 'text/plain', 404);
  } catch (error) {
    if (response.headersSent) return void response.end();
    send(JSON.stringify({ error: (error as Error).message }), 'application/json', 422);
  }
}
