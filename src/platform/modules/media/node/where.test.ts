// What uses each hosted file, and how a prototype's files become the rows of its Media page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { found, itemsOf, nameIn, sorted } from '../items.ts';
import type { HostedFile } from './files.ts';
import { usesOf } from './where.ts';

const DEMO = 'src/prototypes/ana/demo';

test('a file is used by what names it, loads its folder or matches it, up to what a person knows by name', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'media-where-'));
  const write = (file: string, source: string) => {
    const at = path.join(root, file);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, source);
  };
  write(`${DEMO}/street.tsx`, `import { clip } from './_lib/clips';`);
  write(`${DEMO}/_lib/clips.ts`, `export { default as clip } from '../hosted-media/clip.mp4';`);
  write(`${DEMO}/gallery.tsx`, `const all = import.meta.glob('./hosted-media/photos/*.jpg');`);
  write(
    `${DEMO}/sounds.tsx`,
    'const play = (name: string) => new URL(`./hosted-media/sounds/${name}.mp3`, import.meta.url);',
  );
  write(`${DEMO}/map.excalidraw`, JSON.stringify({ image: 'hosted-media/map.png' }));
  write(`${DEMO}/_notes.md`, 'The originals are in `hosted-media/originals/`.');
  write('src/prototypes/ben/other/page.tsx', `import clip from '@/prototypes/ana/demo/hosted-media/clip.mp4';`);
  // The platform's code speaks of the folder in every prototype.
  write(
    'src/platform/modules/media/groups.ts',
    'const inside = (at: string) => at.replace(/^(?:.*?\\/)?hosted-media\\//, "");',
  );

  const files = ['clip.mp4', 'photos/a.jpg', 'photos/a.png', 'sounds/bell.mp3', 'map.png', 'originals/a.jpg'];
  const uses = usesOf(
    root,
    files.map(name => path.join(root, DEMO, 'hosted-media', name)),
  );
  const by = (name: string) => uses.get(path.join(root, DEMO, 'hosted-media', name))!;
  assert.deepEqual(by('clip.mp4'), [
    { by: `${DEMO}/street.tsx`, whole: false },
    { by: 'src/prototypes/ben/other/page.tsx', whole: false },
  ]);
  assert.deepEqual(by('photos/a.jpg'), [{ by: `${DEMO}/gallery.tsx`, whole: true }]);
  assert.deepEqual(by('photos/a.png'), []);
  assert.deepEqual(by('sounds/bell.mp3'), [{ by: `${DEMO}/sounds.tsx`, whole: true }]);
  assert.deepEqual(by('map.png'), [{ by: `${DEMO}/map.excalidraw`, whole: false }]);
  assert.deepEqual(by('originals/a.jpg'), [{ by: `${DEMO}/_notes.md`, whole: true, mentions: true }]);
});

const file = (name: string, size: number, more: Partial<HostedFile> = {}): HostedFile => ({
  path: `hosted-media/${name}`,
  size,
  here: true,
  stored: true,
  uses: [],
  ...more,
});

test('a row is a version of an artifact with what goes with it, or one thing stored in several files', () => {
  const from = { path: 'videos/hook.otio', name: 'Hook' };
  const items = itemsOf([
    file('videos/hook.jpg', 1, { made: { from, version: 'v02', name: 'Still' } }),
    file('sources/films/hook/one.mp4', 9, { made: { from, name: 'Footage, one.mp4' } }),
    file('sources/videos/hook-v02.mp4', 90, { made: { from, version: 'v02', name: 'Full version', opens: 'x' } }),
    file('sources/videos/hook-v01.mp4', 80, { made: { from, version: 'v01', name: 'Full version', earlier: true } }),
    file('ds-home.mp4', 20),
    file('ds-home-dark.mp4', 30),
    file('ds-home.jpg', 1),
    file('photos/tiles/a.jpg', 5, { stored: false }),
  ]);
  assert.deepEqual(
    sorted(items, 'size', true).map(({ kind, name, version, type, folder, size, files, statuses }) => [
      kind,
      name,
      version,
      type,
      folder,
      size,
      files.length,
      statuses.join(),
    ]),
    [
      ['capture', 'Hook', 'v02', 'video', 'Videos', 100, 3, ''],
      ['capture', 'Hook', 'v01', 'video', 'Videos', 80, 1, 'older'],
      ['asset', 'ds-home', undefined, 'video', '', 51, 3, ''],
      ['asset', 'a.jpg', undefined, 'image', 'Photos / Tiles', 5, 1, 'waiting'],
    ],
  );
  assert.deepEqual(items[0]!.files.map(nameIn), ['Full version', 'Footage, one.mp4', 'Still']);
});

test('filters combine, a search finds every word, and columns sort both ways', () => {
  const used = { uses: [{ by: 'src/prototypes/ana/demo/street.tsx', whole: false }] };
  const noted = { uses: [{ by: 'src/prototypes/ana/demo/notes.md', whole: true, mentions: true as const }] };
  const items = itemsOf([
    file('photos/tile-10.jpg', 1, used),
    file('photos/tile-9.jpg', 2, noted),
    file('sounds/tile.mp3', 3),
  ]);
  const names = (found: { name: string }[]) => found.map(({ name }) => name);
  assert.deepEqual(names(found(items, { usage: ['unused'] })), ['tile-9.jpg', 'tile.mp3']);
  assert.deepEqual(names(found(items, { usage: ['unused'], type: ['image', 'video'] })), ['tile-9.jpg']);
  assert.deepEqual(names(found(items, {}, 'TILE photos')), ['tile-10.jpg', 'tile-9.jpg']);
  assert.deepEqual(names(sorted(items, 'name', false)), ['tile-9.jpg', 'tile-10.jpg', 'tile.mp3']);
  assert.deepEqual(names(sorted(items, 'usage', true)), ['tile-10.jpg', 'tile-9.jpg', 'tile.mp3']);
});
