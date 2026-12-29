import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { open, playedFromGit, projectNamed, projects, roomOf, strays, tracked } from './node/room.ts';

function studio(t: { after: (fn: () => void) => void }) {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'cutting-room-')));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const root = path.join(base, 'studio');
  const put = (file: string, bytes = 10) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), Buffer.alloc(bytes));
  };
  fs.mkdirSync(root);
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  fs.writeFileSync(path.join(root, '.gitignore'), 'node_modules/\ndist/\nrenders/\n');
  put('src/prototypes/ana/song-room/meta.json');
  put('src/prototypes/ana/tile-street/meta.json');
  git('add', '.');
  git('-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'first');
  return { base, root, put, git };
}

test('the room is beside the main checkout, for a worktree too', t => {
  const { base, root, git } = studio(t);
  git('worktree', 'add', '-q', path.join(base, 'tree'));
  assert.equal(roomOf(root, {}), `${root}-cutting-room`);
  assert.equal(roomOf(path.join(base, 'tree'), {}), `${root}-cutting-room`);
  assert.equal(roomOf(root, { STUDIO_CUTTING_ROOM: '/elsewhere' }), '/elsewhere');
});

test('a project is a prototype, or one the room has, by its name or part of it', t => {
  const { root } = studio(t);
  const room = roomOf(root, {});
  fs.mkdirSync(path.join(room, 'song-book'), { recursive: true });
  const known = projects(root, room);
  assert.deepEqual(known, ['song-book', 'song-room', 'tile-street']);
  assert.equal(projectNamed('Tile Street', known).name, 'tile-street');
  assert.equal(projectNamed('tile', known).name, 'tile-street');
  assert.deepEqual(projectNamed('song', known), { name: undefined, near: ['song-book', 'song-room'] });
  assert.equal(projectNamed('nothing', known).name, undefined);
});

test('an experiment is dated, never replaces another, and can take work already made', t => {
  const { root, put } = studio(t);
  const room = roomOf(root, {});
  put('node_modules/.cache/song-test/README.md', 7);
  const from = path.join(root, 'node_modules/.cache/song-test');
  const folder = open(room, 'song-room', 'Extra instruments', '2026-01-31', from);
  assert.equal(folder, path.join(room, 'song-room/2026-01-31-extra-instruments'));
  assert.equal(fs.statSync(path.join(folder, 'song-test/README.md')).size, 7);
  assert.ok(fs.existsSync(path.join(folder, 'README.md')));
  assert.ok(!fs.existsSync(from));
  assert.throws(() => open(room, 'song-room', 'Extra instruments', '2026-01-31'), /already/);
  assert.throws(() => open(room, 'song-room', 'Other', 'yesterday'), /date/);
  assert.throws(() => open(room, 'song-room', 'Gone', '2026-01-31', path.join(root, 'nothing')));
  assert.ok(!fs.existsSync(path.join(room, 'song-room/2026-01-31-gone')));
  assert.ok(tracked(root, path.join(root, 'src')));
});

test('strays are heavy work left in the studio, not what belongs there', t => {
  const { root, put } = studio(t);
  put('node_modules/.cache/song-test/raw/one.wav', 700);
  put('node_modules/.cache/song-test/raw/two.wav', 700);
  put('node_modules/.cache/studio-covers/card.webp', 5000);
  put('node_modules/library/big.js', 5000);
  put('dist/app.js', 5000);
  put('films/reel/renders/final.mp4', 5000);
  put('src/prototypes/ana/song-room/hosted-media/song.mp3', 5000);
  put('src/prototypes/ana/song-room/renders/mix.wav', 2000);
  put('mix.wav', 3000);
  put('small.txt', 20);
  assert.deepEqual(strays(root, 1000), [
    { where: '.', bytes: 3020 },
    { where: 'src/prototypes/ana/song-room/renders', bytes: 2000 },
    { where: 'node_modules/.cache/song-test', bytes: 1400 },
  ]);
});

test('video and sound in Git are found at any size, and hosted ones are not', t => {
  const { root, put, git } = studio(t);
  fs.writeFileSync(path.join(root, '.gitignore'), 'node_modules/\n**/hosted-media/*\n');
  put('src/small.mp4');
  put('src/new.WAV');
  put('src/still.webp');
  put('src/hosted-media/song.mp3');
  git('add', 'src/small.mp4');
  assert.deepEqual(playedFromGit(root).sort(), ['src/new.WAV', 'src/small.mp4']);
});
