import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import build from './build.ts';
import { clamp, follow, plan, whole } from './camera.ts';
import { dueAt, videoOf, inDark, inStep, onCanvas, stillsFrom, takesOf, unreached } from './edit.ts';
import { along, frameMs, travel } from './motion.ts';
import { captionsOf, laidOut, loudnessOf, shotsOf, soundsOf, summaryOf, worries } from './timeline.ts';
import type { Step, Track } from './lib/take.ts';
import { FRAMES, STEP } from './node/clock.ts';
import { editsIn, editsOf, notesFor, visualOf } from './node/edits.ts';
import { othersOf } from './node/full.ts';
import { sizesOf } from './node/sizes.ts';
import { newVideo } from './video.ts';
import { versionSource } from './node/version.ts';
import { videoNamed, videoOfFolder, ROOT } from './node/workspace.ts';

const viewport = { width: 1920, height: 1080 };
const wide = { width: 1920, height: 1080 };
const tall = { width: 1080, height: 1920 };
const click = (t: number, x: number, y: number): Step => ({ kind: 'click', t, end: t + 80, label: 'Click', box: { x, y, width: 120, height: 40 } });

test('frames add up to the second', () => {
  for (const fps of [24, 30, 60]) assert.equal(Array.from({ length: fps }, (_, i) => frameMs(i, fps)).reduce((a, b) => a + b), 1000);
});

test('the pointer leaves and lands exactly where it should', () => {
  const [a, b] = [{ x: 10, y: 20 }, { x: 900, y: 400 }];
  assert.deepEqual(along(a, b, 0), a);
  const end = along(a, b, 1);
  assert.ok(Math.hypot(end.x - b.x, end.y - b.y) < 0.001);
  assert.deepEqual(along(a, a, 0.5), a);
  assert.ok(travel(a, a) >= 320 && travel(a, { x: 9000, y: 0 }) <= 950);
});

test('the camera goes to what is pressed and comes back', () => {
  const keys = plan({ steps: [click(3000, 300, 300)], viewport, camera: 'auto' }, wide);
  assert.deepEqual(keys.map(k => k.wide), [true, false, true]);
  assert.ok(keys[1].t < 3000 && keys[1].view.zoom > 1 && keys[2].t > 3080);
});

test('a still camera never moves, and a directed one only goes where it was sent', () => {
  assert.equal(plan({ steps: [click(3000, 300, 300)], viewport, camera: 'still' }, wide).length, 1);
  const look: Step = { kind: 'look', t: 500, end: 500, label: 'Look', box: { x: 1000, y: 500, width: 100, height: 100 }, zoom: 1.5 };
  assert.deepEqual(plan({ steps: [look, click(3000, 300, 300)], viewport, camera: 'auto' }, wide).map(k => k.t), [0, 500]);
});

test('the camera pulls back before the page moves', () => {
  const scroll: Step = { kind: 'scroll', t: 3500, end: 4500, label: 'Scroll' };
  const keys = plan({ steps: [click(3000, 300, 300), scroll], viewport, camera: 'auto' }, wide);
  assert.ok(keys.every(k => k.wide || k.t < 3500) && keys.at(-1)!.wide && keys.at(-1)!.t < 3500);
});

test('every frame stays on the page, in any shape', () => {
  for (const out of [wide, tall]) {
    const frame = whole(viewport, out);
    const keys = plan({ steps: [click(1000, 0, 0), click(6000, 1800, 1040)], viewport, camera: 'auto' }, out);
    for (const v of follow(keys, viewport, out, Array.from({ length: 600 }, (_, i) => (i * 1000) / 60))) {
      assert.ok(v.x - frame.width / 2 / v.zoom >= -0.01 && v.x + frame.width / 2 / v.zoom <= viewport.width + 0.01);
      assert.ok(v.y - frame.height / 2 / v.zoom >= -0.01 && v.y + frame.height / 2 / v.zoom <= viewport.height + 0.01);
    }
  }
  assert.equal(clamp({ x: 0, y: 0, zoom: 0.5 }, viewport, wide).zoom, 1);
});

const shot = (from: string, length = 2) => `<video id="one" src="assets/footage/street.mp4" data-start="0" data-duration="${length}" data-from="${from}" data-media-start="9"></video>`;
const street: Track = { version: 1, fps: 10, half: false, viewport, camera: 'still', touch: false, pointer: Array(100).fill([0, 0, 0]), steps: [], marks: [{ t: 4200, label: 'tiles' }], problems: [] };

test('an edit names the takes it is cut from, each once', () => {
  assert.deepEqual(takesOf(`${shot('tiles')}${shot('tiles')}<video src="assets/logo.mp4"></video>`), ['street']);
});

test('a shot follows its moment when the take is filmed again', () => {
  assert.match(inStep(shot('tiles+0.5'), { street }), /data-media-start="4.7"/);
  assert.equal(inStep(shot('tiles'), {}), shot('tiles'));
});

test('a shot with no moment, or no footage left, is refused', () => {
  assert.throws(() => inStep(shot('walk'), { street }), /doesn't mark. It marks tiles/);
  assert.throws(() => inStep(shot('tiles', 7), { street }), /runs to 11.2s of street, which is 10.0s long/);
});

test('a video runs at 30 frames a second unless its edit says otherwise', () => {
  assert.deepEqual(videoOf('<div id="root" data-composition-id="main" data-duration="27.05">'), { length: 27.05, fps: 30 });
  assert.equal(videoOf('<div data-composition-id="main" data-fps="60" data-duration="9">').fps, 60);
  assert.throws(() => videoOf('<div>'), /data-duration/);
});

test("a storyboard's picture is taken when its moment comes, not before", () => {
  const html = shot('tiles+0.5', 2) + shot('walk').replace('<video', '<video data-still="0.2"');
  const stills = stillsFrom(html, 'street');
  assert.deepEqual(stills.map(s => s.still), [1.4, 0.2]);
  assert.deepEqual(dueAt(stills, 9000, []), []);
  assert.deepEqual(dueAt(stills, 6000, street.marks), []);
  assert.deepEqual(dueAt(stills, 6100, street.marks).map(s => s.i), [0]);
  assert.match(unreached(stills[1], 'street', street.marks, 10).message, /doesn't mark/);
  assert.match(unreached(stills[0], 'street', street.marks, 5).message, /runs past street/);
});

test('each shot becomes a canvas, and its sounds are left out', () => {
  const html = onCanvas(`${shot('tiles')}<video src="logo.mp4"></video><img class="clip shot" src="prototype/hosted-media/a.jpg" /><img class="logo" src="b.svg"><audio src="c.wav"></audio>`);
  assert.match(html, /^<canvas data-shot="0"[^>]*id="one"[^>]*><\/canvas>/);
  assert.match(html, /<video src="logo.mp4">/);
  assert.match(html, /<canvas data-shot class="clip shot" data-picture="prototype\/hosted-media\/a.jpg"><\/canvas><img class="logo"/);
  assert.doesNotMatch(html, /<audio/);
});

test('a video is named by its place in its prototype', () => {
  const at = (inside: string) => videoOfFolder(`${ROOT}/src/prototypes/ada/launch/${inside}`);
  assert.deepEqual(at('videos/_film/hero'), { prototype: 'ada/launch', place: 'launch/films/hero' });
  assert.equal(at('videos/_film/hero-dark').place, 'launch/films/hero-dark');
  assert.equal(at('early-versions/_film/street').place, 'launch/films/early-versions-street');
  assert.throws(() => at('videos/hero'), /isn't one/);
  assert.throws(() => videoOfFolder(`${ROOT}/videos/_film/hero`), /isn't one/);
  assert.throws(() => videoNamed('ada/no-such-video'), /no video/);
});

test('a video goes out full, and smaller for a page', () => {
  assert.deepEqual(sizesOf({ width: 1920, height: 1200 }).map(s => [s.label, s.width, s.height]), [['Web', 1600, 1000], ['Full', 1920, 1200]]);
  assert.deepEqual(sizesOf({ width: 1080, height: 1080 }).map(s => s.label), ['Full']);
});

test('a round’s version shows its file, in the type its visual has', () => {
  const round = { name: 'hero-v02', shape: 'screen', about: 'It’s a hero', still: 22.5, type: 'reel', up: '../..', made: 'ada/launch/videos/hero' };
  const cut = versionSource({ ...round, stage: 'rough cut' });
  assert.match(cut, /from '\.\.\/\.\.\/hosted-media\/videos\/hero-v02\.mp4'/);
  assert.match(cut, /import poster from '\.\.\/\.\.\/hosted-media\/videos\/hero-v02\.jpg'/);
  assert.match(cut, /defineVisual\(\{ format: 'video-screen', type: 'reel', still: 22\.5 \}\)/);
  assert.match(versionSource({ ...round, stage: 'storyboard' }), /<Storyboard .*hero|hero-v02\.json\?url/);
});

test('an edit can tell it’s being made in dark', () => {
  assert.equal(inDark('<!doctype html>\n<html lang="en">'), '<!doctype html>\n<html data-theme="dark" lang="en">');
});

const edit = (inside: string, root = '') => `<div id="root" data-composition-id="main"${root}>${inside}</div>`;
const video = (id: string, more: string) => `<video id="${id}" class="clip shot" src="assets/footage/street.mp4" ${more}></video>`;
const starts = (html: string) => Object.fromEntries(shotsOf(html).map(s => [s.id, s.start]));

test('shots follow each other, and share time where one becomes the next', () => {
  const html = laidOut(edit(video('a', 'data-duration="2"') + video('b', 'data-duration="3" data-enter="grow" data-over="0.5"') + video('c', 'data-duration="1"')));
  assert.deepEqual(starts(html), { a: 0, b: 1.5, c: 4.5 });
  assert.equal(videoOf(html).length, 5.5);
  assert.throws(() => laidOut(edit(video('a', ''))), /a needs a data-duration/);
});

test('an edit that writes its own times keeps them', () => {
  const html = edit(video('a', 'data-start="1" data-duration="2" data-track-index="4"'), ' data-start="0" data-duration="9"');
  assert.equal(laidOut(html), html);
});

test('a note shows in its shot, for as long as it takes to read', () => {
  const note = (more: string) => laidOut(edit(`${video('a', 'data-duration="2"')}${video('b', 'data-duration="4"')}<div data-say="ask" class="clip ask"${more}><p>Make it<br>blue.</p></div>`));
  assert.match(note(' data-in="b" data-at="0.5"'), /id="note-1" data-start="2.5" data-duration="2.114"/);
  assert.throws(() => note(' data-in="z"'), /“z”, which isn't a shot/);
  assert.throws(() => note(''), /name one with data-in/);
});

test('an edit is checked for what went wrong in videos before', () => {
  const two = (more: string) => laidOut(edit(video('a', 'data-duration="2" data-from="tiles"') + video('b', `data-duration="2" ${more}`)));
  assert.deepEqual(worries(two('data-from="tiles+2"'), { street }), []);
  assert.match(worries(two('data-from="tiles+1.5"'), { street })[0], /b shows the last 0.50s of a again. End a at 1.5s/);
  assert.match(worries(two('data-start="1.4"'))[0], /starts 0.60s before a ends/);
  assert.match(worries(two('data-start="2.5"'))[0], /Nothing shows for 0.50s/);
  // The cut someone called awkward, and one of the good ones.
  assert.match(worries(two('data-enter="grow" data-box="1057 762 832 402" data-focus="1150 870 692 304"'))[0], /only 1.20 times/);
  assert.deepEqual(worries(two('data-enter="into" data-box="1430 736 226 181" data-focus="496 620 804 496"')), []);
});

test('captions start with their shots, and the video says what it is', () => {
  const html = laidOut(edit(video('a', 'data-duration="2" data-caption="Say it"') + video('b', 'data-duration="2"') + video('c', 'data-duration="2" data-caption="See it"'), ' data-type="reel" data-about="A street" data-still="5"'));
  assert.deepEqual(captionsOf(html), [{ at: 0, says: 'Say it' }, { at: 4, says: 'See it' }]);
  assert.deepEqual(summaryOf(html), { about: 'A street', type: 'reel', length: 6, still: 5 });
});

test('a version says why it was made, in one line', () => {
  const made = (note?: string) => versionSource({ name: 'hero-v02', shape: 'screen', stage: 'rough cut', about: 'Hero', still: 2, note, up: '../..', made: 'ada/launch/videos/hero' });
  assert.match(made("It's too\n slow"), /still: 2, note: 'It\\'s too slow' \}\)/);
  assert.match(made(), /still: 2 \}\)/);
});

const heardIn = (inside: string, root = '') => soundsOf(laidOut(edit(inside, root)), { street });
const audio = (more: string, src = 'tap-{1-2}.wav') => `<audio src="${src}" ${more}></audio>`;

test('a sound plays at a time in a shot, and stops with the video', () => {
  const shots = video('a', 'data-duration="2"') + video('b', 'data-duration="3"');
  assert.deepEqual(heardIn(shots + audio('data-in="b" data-at="0.5" data-gain="-6" data-fade-out="1"', 'bell.wav')), [{ src: 'bell.wav', at: 2.5, from: 0, seconds: 2.5, gain: -6, fadeIn: 0.03, fadeOut: 1 }]);
  assert.equal(heardIn(shots + audio('data-through="a"', 'bell.wav'))[0].seconds, 2);
  assert.throws(() => heardIn(shots + audio('data-in="z"')), /“z”, which isn't a shot/);
});

test('a sound lands on every moment its take marked, and takes turns', () => {
  const tiles = street.marks.find(m => m.label === 'tiles')!.t / 1000;
  const shots = video('a', `data-duration="2" data-media-start="${tiles - 0.5}"`) + video('b', `data-duration="2" data-media-start="${tiles - 1}"`);
  assert.deepEqual(heardIn(shots + audio('data-on="tiles" data-at="0.1"')).map(s => [s.src, Math.round(s.at * 100) / 100]), [['tap-1.wav', 0.6], ['tap-2.wav', 3.1]]);
  assert.throws(() => heardIn(shots + audio('data-on="rain"')), /plays on “rain”, which no shot shows/);
});

test('what a page played goes with its shot, and fades where the shots do', () => {
  const [a, b] = heardIn(video('a', 'data-duration="2" data-sound="0"') + video('b', 'data-duration="3" data-enter="dissolve" data-over="0.5" data-sound="-3" data-media-start="4"'));
  assert.deepEqual([a.src, a.at, a.seconds, a.fadeOut], ['assets/footage/street.wav', 0, 2, 0.5]);
  assert.deepEqual([b.at, b.from, b.gain, b.fadeIn], [1.5, 4, -3, 0.5]);
});

test('an edit says how loud its video is', () => {
  assert.equal(loudnessOf(edit('', ' data-loudness="-20"')), -20);
  assert.equal(loudnessOf(edit('')), undefined);
});

test('videos in a set each have a folder, and are named by it', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'video-'));
  for (const at of ['01-hook/wide', '02-wall/wide', '02-wall/tall']) {
    fs.mkdirSync(path.join(dir, at), { recursive: true });
    fs.writeFileSync(path.join(dir, at, 'index.html'), '');
  }
  fs.mkdirSync(path.join(dir, 'pictures'));
  const names = (edits: { name: string }[]) => edits.map(e => e.name);
  assert.deepEqual(names(editsIn(dir)), ['01-hook', '02-wall-wide', '02-wall-tall']);
  assert.deepEqual(names(editsOf(dir, { cuts: ['02'], shapes: ['tall'] })), ['02-wall-tall']);
  assert.throws(() => editsOf(dir, { cuts: ['09'] }), /no video called 09/);
  const some = editsOf(dir, { shapes: ['wide'] });
  assert.deepEqual([...notesFor(some, ['02: Quieter', '01: Quicker', '02: At 1:30 too'])], [['02-wall-wide', 'Quieter At 1:30 too'], ['01-hook', 'Quicker']]);
  assert.deepEqual([...notesFor(some.slice(0, 1), ['Quicker'])], [['01-hook', 'Quicker']]);
  assert.throws(() => notesFor(some, ['Quicker']), /Say which video/);
  assert.throws(() => notesFor(some, ['09: Quicker']), /No video being made/);
  fs.rmSync(dir, { recursive: true });
});

test('each video of a set is a visual beside the others', () => {
  const dir = '/launch/videos/_film/thread';
  assert.equal(visualOf(dir, { cut: '03-wall' }), '/launch/videos/wall');
  assert.equal(visualOf('/launch/videos/_film/hero', {}), '/launch/videos/hero');
});

test('the page draws once for each frame of video, so nothing a script moves jumps', async () => {
  const failed: unknown[] = [];
  const page: Record<string, unknown> = {
    document: { getAnimations: () => [], querySelectorAll: () => [] },
    frames: [],
    performance: { now: () => now },
    reportError: (error: unknown) => failed.push(error),
    __filmFrame: (f: () => void) => f(),
  };
  page.window = page.top = page;
  vm.createContext(page);
  vm.runInContext(FRAMES, page);
  const { requestAnimationFrame: ask, cancelAnimationFrame: callOff } = page as unknown as Window;
  let now = 0;
  const drawn: number[] = [];
  const draw = (at: number) => void (drawn.push(at), ask(draw));
  ask(draw);
  let calledOff = false;
  ask(() => { throw new Error('one page script fails'); });
  ask(() => callOff(last));
  const last = ask(() => { calledOff = true; });
  const times: number[] = [];
  for (let i = 0; i < 120; i++) {
    times.push((now += frameMs(i, 60)));
    await vm.runInContext(`${STEP}(16)`, page);
  }
  assert.deepEqual(drawn, times);
  assert.equal(failed.length, 1);
  assert.equal(calledOff, false);
});

test('a new full version replaces only its own video’s earlier ones', () => {
  const files = ['hero-v01.mp4', 'hero-v02.mp4', 'hero-v02-dark.mp4', 'hero-v03.mp4', 'hero-v03-dark.mp4', 'hero-wide-v01.mp4', 'tile-v01.mp4'];
  assert.deepEqual(othersOf(files, 'hero-v03'), ['hero-v01.mp4', 'hero-v02.mp4', 'hero-v02-dark.mp4']);
  // One kept under a name of its own replaces nothing.
  assert.deepEqual(othersOf(files, 'hero'), []);
});

test('a prototype’s Media page knows each file a video was made into, and the footage it’s cut from', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'film-made-'));
  const prototype = 'src/prototypes/ana/launch';
  const dir = path.join(root, prototype);
  fs.mkdirSync(path.join(dir, 'videos'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'hosted-media'));
  const file = JSON.parse(newVideo('hero', '_film/hero/wide'));
  file.metadata.studio.id = 'v'.repeat(16);
  file.metadata.studio.versions = [{ name: 'v01' }, { name: 'v02' }];
  fs.writeFileSync(path.join(dir, 'videos/hero.otio'), JSON.stringify(file));
  const names = ['videos/hero.mp4', 'videos/hero.jpg', 'sources/videos/hero-v01.mp4', 'sources/videos/hero-v02.mp4', 'sources/films/hero/one.mp4', 'photo.jpg'];
  fs.writeFileSync(path.join(dir, 'hosted-media/media.json'), JSON.stringify({ files: Object.fromEntries(names.map(name => [name, {}])) }));
  const made = build.madeFrom!({ root, prototype });
  assert.deepEqual(
    made.map(({ file, name, version, earlier, from }) => [file.replace(`${prototype}/hosted-media/`, ''), name, version, Boolean(earlier), from.name]),
    [
      ['videos/hero.mp4', 'Web copy', 'v02', false, 'Hero'],
      ['videos/hero.jpg', 'Still', 'v02', false, 'Hero'],
      ['sources/videos/hero-v01.mp4', 'Full version', 'v01', true, 'Hero'],
      ['sources/videos/hero-v02.mp4', 'Full version', 'v02', false, 'Hero'],
      ['sources/films/hero/one.mp4', 'Footage, one.mp4', undefined, false, 'Hero'],
    ],
  );
  assert.ok(made.every(each => each.needed));
});
