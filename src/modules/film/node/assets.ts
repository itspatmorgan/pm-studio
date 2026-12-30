// What an edit's page asks for while it's drawn, for making a video (compose.ts) and for playing one live (live.ts).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import type { ServerResponse } from 'node:http';
import path from 'node:path';
import type { Size, Track } from '../lib/take.ts';
import { drawings } from './cut.ts';
import { videoOfFolder, ROOT, workOf } from './workspace.ts';

const CDN = 'https://cdn.jsdelivr.net/';

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

/** What an edit loads from the network, kept so a video can be made again without it. */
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

/** Where a video's own files are for its edits: `prototype/` is its prototype's folder, and `work/` its folder in the cutting room. */
export function placesOf(dir: string) {
  return { prototype: path.join(ROOT, 'src', 'prototypes', videoOfFolder(dir).prototype), work: path.dirname(workOf(dir).renders) };
}
export function fileAt(places: { prototype: string; work: string }, folder: string, src: string) {
  const [, name, rest] = /^(prototype|work)\/(.+)$/.exec(src) ?? [];
  const base = name ? places[name as 'prototype' | 'work'] : folder;
  const file = path.resolve(base, rest ?? src);
  return file.startsWith(base + path.sep) ? file : undefined;
}

/** An edit that loads what it would from the network from here instead. */
export const fromHere = (html: string) => html.replaceAll(CDN, 'cdn/');

type Asked = {
  dir: string;
  folder: string;
  html: string;
  size: Size;
  tracks: Record<string, Track>;
  /** The footage of a take, as a video to read. */
  video(take: string): Promise<string>;
};

/** Answers for one of an edit's files, by its address from the edit's page. Says whether there was one. */
export function answering({ dir, folder, html, size, tracks, video }: Asked) {
  const places = placesOf(dir);
  // What the edit itself loads from the network, which is all that's fetched for it.
  const scripts = html.split(CDN).slice(1).map(after => /^[\w@./-]*/.exec(after)![0]);
  return async (at: string, response: ServerResponse): Promise<boolean> => {
    const send = (body: string | Buffer, type: string) => (response.writeHead(200, { 'content-type': type }).end(body), true);
    const script = scripts.find(each => at === `cdn/${each}`);
    if (script) return send(await fromCdn(script), 'text/javascript');
    const [, take, kind] = /^take\/([\w-]+)\.(json|h264)$/.exec(at) ?? [];
    if (take && !tracks[take]) return false;
    if (kind === 'json') return send(JSON.stringify({ fps: tracks[take!]!.fps, drawings: drawings(tracks[take!]!, size) }), TYPES['.json']!);
    if (kind) {
      const from = await video(take!);
      response.writeHead(200);
      spawn('ffmpeg', ['-v', 'error', '-i', from, '-c:v', 'copy', '-bsf:v', 'h264_mp4toannexb,h264_metadata=aud=insert', '-f', 'h264', '-'], { stdio: ['ignore', 'pipe', 'inherit'] }).stdout.pipe(response);
      return true;
    }
    const file = fileAt(places, folder, at);
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) return false;
    response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
    return true;
  };
}
