import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clamp, follow, plan, whole } from './camera.ts';
import { dueAt, filmOf, inDark, inStep, stillsFrom, takesOf, unreached, withStills } from './edit.ts';
import { along, frameMs, travel } from './motion.ts';
import type { Step, Track } from './lib/take.ts';
import { sizesOf } from './node/sizes.ts';
import { versionSource } from './node/version.ts';
import { filmNamed, filmOfFolder, ROOT } from './node/workspace.ts';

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

test('a film runs at 30 frames a second unless its edit says otherwise', () => {
  assert.deepEqual(filmOf('<div id="root" data-composition-id="main" data-duration="27.05">'), { length: 27.05, fps: 30 });
  assert.equal(filmOf('<div data-composition-id="main" data-fps="60" data-duration="9">').fps, 60);
  assert.throws(() => filmOf('<div>'), /data-duration/);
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

test('a storyboard shows each shot where its footage would be', () => {
  const html = withStills(`${shot('tiles')}<video src="logo.mp4"></video>`, { 0: 'one.jpg' });
  assert.match(html, /^<img data-shot id="one" src="one.jpg" data-start="0"/);
  assert.match(html, /<video src="logo.mp4">/);
});

test('a film is named by its place in its prototype', () => {
  const at = (inside: string) => filmOfFolder(`${ROOT}/src/prototypes/ada/launch/${inside}`);
  assert.deepEqual(at('films/_film/hero'), { prototype: 'ada/launch', place: 'launch/films/hero' });
  assert.equal(at('films/_film/hero-dark').place, 'launch/films/hero-dark');
  assert.equal(at('early-versions/_film/street').place, 'launch/films/early-versions-street');
  assert.throws(() => at('films/hero'), /isn't one/);
  assert.throws(() => filmOfFolder(`${ROOT}/films/_film/hero`), /isn't one/);
  assert.throws(() => filmNamed('ada/no-such-film'), /no film/);
});

test('a film goes out full, and smaller for a page', () => {
  assert.deepEqual(sizesOf({ width: 1920, height: 1200 }).map(s => [s.label, s.width, s.height]), [['Web', 1600, 1000], ['Full', 1920, 1200]]);
  assert.deepEqual(sizesOf({ width: 1080, height: 1080 }).map(s => s.label), ['Full']);
});

test('a round’s version shows its file, in the type its visual has', () => {
  const round = { name: 'hero-v02', shape: 'screen', title: 'it’s a hero', type: 'reel', length: 25, up: '../..' };
  const cut = versionSource({ ...round, stage: 'rough cut' });
  assert.match(cut, /from '\.\.\/\.\.\/hosted-media\/films\/hero-v02\.mp4'/);
  assert.match(cut, /defineVisual\(\{ format: 'video-screen', type: 'reel', still: 22\.5 \}\)/);
  assert.match(versionSource({ ...round, stage: 'storyboard' }), /<Storyboard .*hero|hero-v02\.json\?url/);
});

test('an edit can tell it’s being made in dark', () => {
  assert.equal(inDark('<!doctype html>\n<html lang="en">'), '<!doctype html>\n<html data-theme="dark" lang="en">');
});
