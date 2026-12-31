// What uses each hosted file, and how a prototype's files are put together on its Media page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { groupsOf, nameIn, unused } from '../groups.ts';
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

test('what was cut from an artifact is one row, and so is one thing stored in several files', () => {
  const file = (name: string, size: number, more: Partial<HostedFile> = {}): HostedFile => ({
    path: `hosted-media/${name}`,
    size,
    here: true,
    stored: true,
    uses: [],
    ...more,
  });
  const from = { path: 'videos/hook.otio', name: 'Hook' };
  const groups = groupsOf([
    file('videos/hook.jpg', 1, { made: { from, version: 'v02', name: 'Still' } }),
    file('sources/videos/hook-v02.mp4', 90, {
      made: { from, version: 'v02', name: 'Full version', opens: 'o'.repeat(16) },
    }),
    file('ds-home.mp4', 20),
    file('ds-home-dark.mp4', 30),
    file('ds-home.jpg', 1),
    file('photos/a.jpg', 5),
    file('solo.png', 2),
  ]);
  assert.deepEqual(
    groups.map(({ section, name, version, size, files }) => [section, name, version, size, files.length]),
    [
      ['made', 'Hook', 'v02', 91, 2],
      ['stored', 'ds-home', undefined, 51, 3],
      ['stored', 'Photos', undefined, 5, 1],
      ['stored', 'solo.png', undefined, 2, 1],
    ],
  );
  assert.deepEqual(
    groups.map(group => nameIn(group, group.files[0]!)),
    ['Full version', 'ds-home-dark.mp4', 'a.jpg', 'solo.png'],
  );
  assert.equal(unused(groups[0]!.files[0]!), false, 'kept on purpose');
  assert.equal(unused(groups[3]!.files[0]!), true);
  assert.equal(unused(file('b.jpg', 1, { uses: [{ by: 'a.md', whole: true, mentions: true }] })), true);
});
