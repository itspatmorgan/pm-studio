// Files the published site streams from the studio's bucket instead of carrying (`pnpm media stream`). Importing one gives
// its address, `/hosted/<sha256>.<ext>`. On the published site site/worker.js answers there; here, `serveHosted` does, from the
// copy on this computer, which it downloads the first time the file is played.
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { FOLDER, hostedFolders, hostedUnder, readManifest, updateManifest, type Entry } from './media.ts';

export const LIST = 'hosted.json';

/** The name a streamed file is asked for by: its hash, and its extension so it's served as what it is. */
export const streamedName = (file: string, entry: Entry) => `${entry.sha256}${path.extname(file).toLowerCase()}`;

/** Marks every hosted file at or under `target` as streamed, or with `on` false as carried by the site again. */
export function stream(root: string, target: string, on = true) {
  const files = hostedUnder(root, target);
  if (!files.length) throw new Error(`No hosted files at ${target}. Stream files kept in a ${FOLDER}/ folder.`);
  const changed: string[] = [];
  for (const { folder, name } of files) {
    const file = path.relative(root, path.join(folder, name));
    // Nothing imports a file in public/: a page asks for it by its place.
    if (on && file.startsWith(`public${path.sep}`)) throw new Error(`${file} is in public/, so no import can give it another address. Move it under src/.`);
    const saved = updateManifest(folder, all => {
      if (!all[name] || !!all[name].streamed === on) return false;
      if (on) all[name].streamed = true;
      else delete all[name].streamed;
      return true;
    });
    if (saved) changed.push(file);
  }
  return changed;
}

const TYPES: Record<string, string> = { '.aac': 'audio/aac', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webm': 'video/webm' };

/** Answers for streamed files on this computer: the dev server, and a preview of the build. */
export function serveHosted(root: string, download: (file: string) => Promise<unknown>) {
  const downloading = new Map<string, Promise<unknown>>();
  return async (req: IncomingMessage, res: ServerResponse, next: (error?: unknown) => void) => {
    const [, asked] = /\/hosted\/([0-9a-f]{64}\.[a-z0-9]+)(?:\?|$)/.exec(req.url ?? '') ?? [];
    if (!asked) return next();
    const file = find(root, asked);
    if (!file) return void res.writeHead(404).end();
    try {
      if (!fs.existsSync(file)) {
        if (!downloading.has(file)) downloading.set(file, download(file).finally(() => downloading.delete(file)));
        await downloading.get(file);
      }
      const { size } = fs.statSync(file);
      const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '') ?? [];
      const partial = !!(from || to);
      const start = from ? Number(from) : to ? Math.max(0, size - Number(to)) : 0;
      const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
      if (start > end) return void res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      res.writeHead(partial ? 206 : 200, {
        'Accept-Ranges': 'bytes',
        'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
        'Content-Length': end - start + 1,
        ...(partial && { 'Content-Range': `bytes ${start}-${end}/${size}` }),
      });
      if (req.method === 'HEAD') return void res.end();
      const body = fs.createReadStream(file, { start, end });
      // A player drops a request whenever it moves along the song.
      res.on('close', () => body.destroy());
      body.on('error', () => res.destroy()).pipe(res);
    } catch (error) {
      next(error);
    }
  };
}

function find(root: string, asked: string) {
  for (const folder of hostedFolders(root))
    for (const [name, entry] of Object.entries(readManifest(folder).files))
      if (entry.streamed && streamedName(name, entry) === asked) return path.join(folder, name);
  return undefined;
}
