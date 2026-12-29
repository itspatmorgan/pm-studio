import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { follow, open, playedFromGit, projectNamed, projects, promote, roomOf, strays, tracked, where } from './node/room.ts';
import { view } from './node/view.ts';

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
  fs.writeFileSync(path.join(root, 'src/prototypes/ana/song-room/meta.json'), '{"studioId":"song1"}');
  put('src/prototypes/ana/tile-street/meta.json');
  fs.writeFileSync(path.join(root, 'src/prototypes/ana/tile-street/meta.json'), '{"studioId":"tile1"}');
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

test('experiments follow a prototype that is renamed', t => {
  const { root } = studio(t);
  const room = roomOf(root, {});
  open(room, 'song-room', 'First', '2026-01-31');
  follow(root, room);
  fs.renameSync(path.join(root, 'src/prototypes/ana/song-room'), path.join(root, 'src/prototypes/ana/listening-room'));
  follow(root, room);
  assert.ok(fs.existsSync(path.join(room, 'listening-room/2026-01-31-first/README.md')));
  assert.ok(!fs.existsSync(path.join(room, 'song-room')));
});

test('promoting copies one piece, notes it once, and never replaces a different one unasked', t => {
  const { root } = studio(t);
  const room = roomOf(root, {});
  const folder = open(room, 'song-room', 'Cello', '2026-01-31');
  const take = (name: string, body: string) => {
    fs.mkdirSync(path.join(folder, 'out'), { recursive: true });
    fs.writeFileSync(path.join(folder, 'out', name), body);
    return path.join(folder, 'out', name);
  };
  const one = take('one.mp3', 'one');
  const { target, better } = promote(root, room, one, 'song', '2026-02-01', { as: 'cello.mp3' });
  assert.equal(path.relative(root, target), 'src/prototypes/ana/song-room/hosted-media/cello.mp3');
  assert.equal(better, undefined);
  promote(root, room, 'song-room/2026-01-31-cello/out/one.mp3', 'song-room', '2026-02-01', { as: 'cello.mp3' });
  const notes = fs.readFileSync(path.join(folder, 'README.md'), 'utf8');
  assert.equal(notes.split('hosted-media/cello.mp3').length, 2);
  assert.match(notes, /## Promoted/);

  const two = take('two.mp3', 'two');
  assert.throws(() => promote(root, room, two, 'song', '2026-02-01', { as: 'cello.mp3' }), /--replace/);
  promote(root, room, two, 'song', '2026-02-01', { as: 'cello.mp3', replace: true });
  assert.equal(fs.readFileSync(target, 'utf8'), 'two');
  assert.equal(promote(root, room, take('three.wav', '3'), 'src/kit/hosted-media/sound', '2026-02-01').better, '.mp3 or .m4a');
  assert.throws(() => promote(root, room, two, 'src/kit', '2026-02-01'), /isn't a prototype/);
  assert.throws(() => promote(root, room, two, 'song', '2026-02-01', { as: '../out.mp3' }), /file name/);
  assert.throws(() => promote(root, room, two, 'song', '2026-02-01', { as: 'two.wav' }), /kind of file/);
  assert.throws(() => promote(root, room, path.join(root, '.gitignore'), 'song', '2026-02-01'), /isn't in the cutting room/);
});

test('the page shows every piece by an address that works for any name', t => {
  const { root } = studio(t);
  const folder = open(roomOf(root, {}), 'song-room', 'Cello', '2026-01-31');
  assert.throws(() => view(folder), /no sound/);
  fs.mkdirSync(path.join(folder, 'raw #1'));
  fs.writeFileSync(path.join(folder, 'raw #1', 'a "b" <c>.mp3'), 'x');
  fs.writeFileSync(path.join(folder, 'still.png'), 'x');
  const html = fs.readFileSync(view(folder), 'utf8');
  assert.match(html, /src="raw%20%231\/a%20%22b%22%20%3Cc%3E\.mp3"/);
  assert.ok(!html.includes('<c>'));
  assert.match(html, /2 pieces/);
});

test('a place for another tool stays inside the room', t => {
  const { root } = studio(t);
  const room = roomOf(root, {});
  assert.ok(fs.existsSync(where(room, 'films/launch/renders')));
  assert.throws(() => where(room, '../out'), /isn't a place/);
  assert.throws(() => where(room, 'films/../../out'), /isn't a place/);
});
