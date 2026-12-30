// Makes a film from its edit in one pass: compositor.js draws every frame in Chrome and sends it here, and it goes straight into the
// finished file, with the sound mixed beforehand. Nothing is encoded twice after it's filmed, and nothing waits on the disk.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import type { Page } from 'playwright';
import { filmOf, onCanvas, sourcesOf } from '../edit.ts';
import type { Size, Track } from '../lib/take.ts';
import { loudnessOf, type Heard, soundsOf } from '../timeline.ts';
import { type Drawing, drawings } from './cut.ts';
import { launch } from './record.ts';
import { filmOfFolder, ROOT, workOf } from './workspace.ts';

const COMPOSITOR = path.join(import.meta.dirname, '..', 'compositor.js');
const CDN = 'https://cdn.jsdelivr.net/';

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

/** Runs a program and answers with what it said. */
export const ran = (command: string, args: string[]) =>
  new Promise<string>((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let said = '';
    for (const out of [child.stdout, child.stderr]) out.on('data', data => (said += data));
    child.on('error', () => reject(new Error(`Film needs ${command} on the PATH.`)));
    child.on('close', code => (code ? reject(new Error(`${command} stopped with ${code}. ${said.trim().split('\n').slice(-4).join('\n')}`)) : resolve(said)));
  });

/** What an edit loads from the network, kept so a film can be made again without it. */
async function fromCdn(what: string) {
  const kept = path.join(ROOT, 'node_modules/.cache/studio-film/cdn', what.replaceAll('/', '_'));
  if (!fs.existsSync(kept)) {
    const answer = await fetch(CDN + what);
    if (!answer.ok) throw new Error(`${CDN}${what} answered ${answer.status}.`);
    fs.mkdirSync(path.dirname(kept), { recursive: true });
    fs.writeFileSync(kept, Buffer.from(await answer.arrayBuffer()));
  }
  return fs.readFileSync(kept);
}

/** Where a film's own files are for its edits: `prototype/` is its prototype's folder, and `work/` its folder in the cutting room. */
function placesOf(dir: string) {
  return { prototype: path.join(ROOT, 'src', 'prototypes', filmOfFolder(dir).prototype), work: path.dirname(workOf(dir).renders) };
}
function fileAt(places: { prototype: string; work: string }, folder: string, src: string) {
  const [, name, rest] = /^(prototype|work)\/(.+)$/.exec(src) ?? [];
  const base = name ? places[name as 'prototype' | 'work'] : folder;
  const file = path.resolve(base, rest ?? src);
  return file.startsWith(base + path.sep) ? file : undefined;
}

export type Scene = {
  /** The film's folder, for what its edit uses. */
  dir: string;
  /** The assembled edit (board.ts), and the page as it's drawn: with its times worked out. */
  folder: string;
  html: string;
  size: Size;
  /** Pixels for each of the film's own. */
  scale: number;
  footage: string;
  tracks: Record<string, Track>;
  shape: string;
  /** For a storyboard: a picture of the page for each shot of footage, and how it's drawn, in place of the footage. */
  stills?: Record<number, { file: string; drawing: Drawing }>;
};

/** Opens an edit with its compositor ready to draw it. `frame` is given each frame it sends, in order. */
async function open({ dir, folder, html, size, scale, footage, tracks, stills }: Scene, frame?: (pixels: Buffer) => Promise<void>) {
  const places = placesOf(dir);
  const files = new Map<string, string>();
  const shots = Object.fromEntries(
    sourcesOf(html).map(({ i, take, from }) => {
      const still = stills?.[i];
      if (still) files.set(`/still/${i}.jpg`, still.file);
      return [i, still ? { still: `/still/${i}.jpg`, drawing: still.drawing } : { take, from }];
    }),
  );
  // What the edit itself loads from the network, which is all that's fetched for it.
  const scripts = html.split(CDN).slice(1).map(after => /^[\w@./-]*/.exec(after)![0]);
  const failed: Error[] = [];
  // They arrive a few at once, so each waits for the one before it.
  const taken: Promise<void>[] = [];
  const arrived = new Map<number, () => void>();
  const before = (n: number) => (n ? (taken[n] ??= new Promise(done => arrived.set(n, done))) : undefined);
  const server = http.createServer(async (request, response) => {
    const { pathname } = new URL(request.url!, 'http://film');
    const at = decodeURIComponent(pathname);
    const send = (body: string | Buffer, type: string) => void response.writeHead(200, { 'content-type': type }).end(body);
    try {
      if (at.startsWith('/frame/') && frame) {
        const n = Number(at.slice(7));
        const pieces: Buffer[] = [];
        for await (const piece of request) pieces.push(piece as Buffer);
        await before(n);
        await frame(Buffer.concat(pieces));
        delete taken[n];
        void before(n + 1);
        arrived.get(n + 1)!();
        arrived.delete(n + 1);
        return send('', 'text/plain');
      }
      if (at === '/') return send(onCanvas(html).replaceAll(CDN, '/cdn/'), 'text/html');
      const script = scripts.find(each => at === `/cdn/${each}`);
      if (script) return send(await fromCdn(script), 'text/javascript');
      const [, take, kind] = /^\/take\/([\w-]+)\.(json|h264)$/.exec(at) ?? [];
      if (kind === 'json') return send(JSON.stringify({ fps: tracks[take].fps, drawings: drawings(tracks[take], size) }), TYPES['.json']);
      if (kind) {
        response.writeHead(200);
        spawn('ffmpeg', ['-v', 'error', '-i', path.join(footage, take, 'clean.mp4'), '-c:v', 'copy', '-bsf:v', 'h264_mp4toannexb,h264_metadata=aud=insert', '-f', 'h264', '-'], { stdio: ['ignore', 'pipe', 'inherit'] }).stdout.pipe(response);
        return;
      }
      const file = files.get(at) ?? fileAt(places, folder, at.slice(1));
      if (!file || !fs.existsSync(file)) {
        if (at !== '/favicon.ico') failed.push(new Error(`The edit uses ${at.slice(1)}, which isn't there.`));
        return void response.writeHead(404).end();
      }
      response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
      fs.createReadStream(file).pipe(response);
    } catch (error) {
      failed.push(error as Error);
      response.writeHead(500).end();
    }
  });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  const browser = await launch();
  const close = async () => {
    await browser.close();
    server.close();
    server.closeAllConnections();
  };
  try {
    const page = await browser.newPage({ viewport: size, deviceScaleFactor: scale });
    page.on('pageerror', error => failed.push(error));
    // Nothing here goes through page.route: it would pass every frame's pixels through Playwright, at a second each.
    await page.addInitScript('window.__timelines = {}');
    const session = await page.context().newCDPSession(page);
    await page.exposeFunction('__picture', async () => {
      const clip = { x: 0, y: 0, ...size, scale };
      return (await session.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip })).data;
    });
    await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`, { waitUntil: 'load' });
    await page.addScriptTag({ path: COMPOSITOR });
    await page.evaluate('document.fonts.ready');
    if (failed.length) throw failed[0];
    await page.evaluate(`window.__film = compositor(${JSON.stringify({ scale, shots })}), undefined`);
    return { page, failed, close };
  } catch (error) {
    await close();
    throw failed[0] ?? error;
  }
}

/** Opens an edit to look at moments of it. */
export async function look(scene: Scene): Promise<{ page: Page; show(seconds: number): Promise<Buffer>; close(): Promise<void> }> {
  const { page, failed, close } = await open(scene);
  return {
    page,
    close,
    async show(seconds) {
      await page.evaluate(`__film.show(${seconds}).then(() => undefined)`);
      if (failed.length) throw failed[0];
      return page.screenshot({ type: 'jpeg', quality: 88 });
    },
  };
}

/** Mixes a film's sounds into one recording as long as it is. Its loudness is brought to what the edit asks for, if it does. */
async function mix(scene: Scene, sounds: Heard[], length: number, to: string) {
  const places = placesOf(scene.dir);
  const inputs = sounds.flatMap(({ src, from }) => {
    const take = /^assets\/footage\/([\w-]+)\.wav$/.exec(src)?.[1];
    const file = take ? path.join(scene.footage, take, 'sound.wav') : fileAt(places, scene.folder, src);
    if (!file || !fs.existsSync(file)) throw new Error(take ? `${take} recorded no sound. Set sound: true in its take.` : `The edit plays ${src}, which isn't there.`);
    return ['-ss', String(from), '-i', file];
  });
  const layers = sounds.map(({ at, seconds, gain, fadeIn, fadeOut }, i) => {
    const long = Math.round(Math.min(seconds, length - at) * 1000) / 1000;
    return `[${i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=0:${long},afade=t=in:d=${fadeIn}:curve=qsin,afade=t=out:st=${Math.max(0, long - fadeOut)}:d=${fadeOut}:curve=qsin,volume=${gain}dB,adelay=${Math.round(at * 1000)}:all=1[s${i}]`;
  });
  const all = `${layers.join(';')};${sounds.map((_, i) => `[s${i}]`).join('')}amix=inputs=${sounds.length}:normalize=0:dropout_transition=0,apad=whole_dur=${length}[a]`;
  const raw = `${to}.raw.wav`;
  await ran('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', all, '-map', '[a]', '-t', String(length), '-c:a', 'pcm_f32le', raw]);
  const measured = async (file: string) => Number(/I:\s+(-?[\d.]+) LUFS/.exec((await ran('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128', '-f', 'null', '-'])).split('Summary:').at(-1)!)?.[1] ?? Number.NaN);
  const wanted = loudnessOf(scene.html);
  const had = await measured(raw);
  // Below this there's nothing to bring up but noise.
  const change = wanted === undefined || !(had > -70) ? 0 : wanted - had;
  await ran('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `volume=${change}dB,alimiter=limit=0.88:level=0:attack=2:release=60`, '-c:a', 'pcm_s24le', to]);
  fs.rmSync(raw);
  return measured(to);
}

/** Makes the film: `out`, at the quality asked for. Answers with how loud it is, when it has sound. */
export async function compose(scene: Scene, out: string, { fps, crf, preset }: { fps: number; crf: number; preset: string }) {
  const { length } = filmOf(scene.html);
  const frames = Math.round(length * fps);
  const [width, height] = [Math.round(scene.size.width * scene.scale), Math.round(scene.size.height * scene.scale)];
  const sounds = soundsOf(scene.html, scene.tracks);
  const track = `${out}.wav`;
  const loudness = sounds.length ? await mix(scene, sounds, frames / fps, track) : undefined;
  const encoder = spawn(
    'ffmpeg',
    ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${width}x${height}`, '-framerate', String(fps), '-i', '-', ...(sounds.length ? ['-i', track] : []), '-vf', 'scale=out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p', '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', ...(sounds.length ? ['-c:a', 'aac', '-b:a', '256k', '-shortest'] : []), '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const done = new Promise<void>((resolve, reject) => {
    encoder.on('error', reject);
    encoder.on('close', code => (code ? reject(new Error(`ffmpeg stopped with ${code}.`)) : resolve()));
  });
  done.catch(() => {});
  encoder.stdin.on('error', () => {});
  const film = await open(scene, async pixels => {
    if (!encoder.stdin.write(pixels)) await Promise.race([new Promise<void>(r => encoder.stdin.once('drain', () => r())), done]);
  }).catch(error => (encoder.kill(), Promise.reject(error)));
  try {
    const pages = (await film.page.evaluate(`__film.film(${frames}, ${fps})`)) as number;
    if (film.failed.length) throw film.failed[0];
    encoder.stdin.end();
    await done;
    return { frames, pages, loudness };
  } catch (error) {
    encoder.kill();
    fs.rmSync(out, { force: true });
    throw film.failed[0] ?? error;
  } finally {
    await film.close();
    fs.rmSync(track, { force: true });
  }
}

