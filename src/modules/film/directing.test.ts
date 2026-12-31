import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { type Dials, moved, sameSetting, setTo, parseDials, settingOf, withDials } from './dials.ts';
import type from './type.ts';
import { type Clip, type Shown, currentOf, editAt, folderFor, idIn, newVideo, parseVideo, problemsOf, savedAsNew, savedIn, tracksOf, versionAfter, withId, writeVideo } from './video.ts';
import { clock, groupsOf, labelled, lanesOf, nameOf, ticksOf } from './lanes.ts';
import { addVersion } from './node/videos.ts';
import { roundsOf } from './node/rounds.ts';
import { trimsOf } from './timeline.ts';

const dials: Dials = {
  pull: { label: 'Pull back', at: 1, for: 2, from: 0, until: 4 },
  length: { label: 'Length', group: 'Shots', value: 10, min: 4, max: 10, step: 0.1 },
};

test('an edit reads its dials by name, and says when one is missing', () => {
  const html = withDials('<head><title>x</title></head><video data-duration="{length}" data-from="house+{length}"></video>', dials);
  assert.match(html, /data-duration="10" data-from="house\+10"/);
  assert.match(html, /<head><script>window\.dials = {"pull":{"at":1,"for":2},"length":10}<\/script>/);
  assert.throws(() => withDials('<video data-duration="{speed}">', dials), /\{speed\}/);
  assert.throws(() => withDials('<video data-duration="{pull}">', dials), /isn’t a number/);
});

test('a stretch moves whole or by either end, and stays inside where it may be', () => {
  const pull = dials.pull as Extract<Dials[string], { at: number }>;
  assert.deepEqual(moved(pull, 'whole', 5), { at: 2, for: 2 });
  assert.deepEqual(moved(pull, 'start', 0.5), { at: 1.5, for: 1.5 });
  assert.deepEqual(moved(pull, 'start', 9), { at: 2.9, for: 0.1 });
  assert.deepEqual(moved(pull, 'end', 9), { at: 1, for: 3 });
});

test('a setting changes only how the dials are set', () => {
  const set = { ...settingOf(dials), length: 7 };
  const next = setTo(dials, set);
  assert.equal((next.length as { value: number }).value, 7);
  assert.equal(next.length!.label, 'Length');
  assert.ok(sameSetting(settingOf(next), set));
  assert.deepEqual(setTo(dials, { gone: 3 }), dials);
});

const empty = JSON.stringify({ OTIO_SCHEMA: 'Timeline.1', name: 'Hero', metadata: { resolve: { kept: true }, studio: { id: 'abcdefghjkmnpqrs' } }, tracks: { OTIO_SCHEMA: 'Stack.1', markers: [{ OTIO_SCHEMA: 'Marker.2', name: 'Too slow', color: 'GREEN', marked_range: { OTIO_SCHEMA: 'TimeRange.1', start_time: { OTIO_SCHEMA: 'RationalTime.1', value: 48, rate: 24 } } }], children: [] } });

test('a video is an OpenTimelineIO timeline with versions, and what another editor wrote stays', () => {
  const video = { edit: '_film/launch/hero/wide', versions: [{ name: 'v01' }, { name: 'v02', note: 'Slower' }], current: undefined };
  const written = writeVideo(empty, video);
  assert.deepEqual(parseVideo(written), video);
  assert.deepEqual(JSON.parse(written).metadata.resolve, { kept: true });
  assert.equal(JSON.parse(written).tracks.markers[0].color, 'GREEN');
});

test('a video’s newest version is current unless an older one is named', () => {
  const versions = [{ name: 'v01' }, { name: 'v02' }];
  assert.equal(currentOf({ edit: '', versions })!.name, 'v02');
  assert.equal(currentOf({ edit: '', versions, current: 'v01' })!.name, 'v01');
  assert.equal(currentOf({ edit: '', versions: [] }), undefined);
  const saying = (studio: object) => problemsOf(JSON.stringify({ OTIO_SCHEMA: 'Timeline.1', metadata: { studio: { edit: '_film/hero/wide', ...studio } }, tracks: {} }));
  assert.deepEqual(saying({ versions, current: 'v01' }), []);
  assert.match(saying({ versions, current: 'v03' })[0]!, /one of its finished versions/);
  assert.match(saying({ versions: [{ name: 'A' }] })[0]!, /list of/);
});

test('its permanent ID is Studio’s own metadata, and a file that isn’t a video says why', () => {
  assert.equal(idIn(withId(empty, '0123456789abcdef')), '0123456789abcdef');
  assert.match(problemsOf('{}')[0]!, /OpenTimelineIO/);
  assert.match(problemsOf(empty)[0]!, /metadata\.studio\.edit/);
  assert.match(problemsOf('{')[0]!, /valid JSON/);
});

test('clips that share time go on tracks of their own, with gaps between', () => {
  const clip = (name: string, kind: Clip['kind'], at: number, length: number): Clip => ({ name, kind, file: `${name}/clean.mp4`, from: 0, at, length });
  const tracks = tracksOf([clip('music', 'Audio', 0, 9), clip('one', 'Video', 0, 4), clip('two', 'Video', 3.5, 3), clip('three', 'Video', 7, 2)]);
  assert.deepEqual(tracks.map(track => [track.kind, (track.children as { name?: string }[]).map(each => each.name ?? 'gap')]), [['Video', ['one', 'gap', 'three']], ['Video', ['gap', 'two']], ['Audio', ['music']]]);
});

const shown = (name: string, kind: Shown['kind'], at: number, length: number): Shown => ({ name, kind, file: '', from: 0, at, length });

test('what overlaps takes turns on two rows, and a sound that plays often has one name', () => {
  assert.deepEqual(lanesOf([{ from: 0, to: 3 }, { from: 2.5, to: 5.5 }, { from: 5, to: 8 }]), [0, 1, 0]);
  assert.deepEqual(lanesOf([{ from: 5, to: 8 }, { from: 0, to: 5 }]), [0, 0]);
  const all = [shown('tap-1', 'Audio', 1, 0.2), shown('sea', 'Audio', 0, 8), shown('tap-2', 'Audio', 1.1, 0.2), { ...shown('desk', 'Audio', 0, 2), called: 'Guitar' }];
  assert.deepEqual(groupsOf(all, nameOf).map(([name, each]) => [name, each.length]), [['Tap', 2], ['Sea', 1], ['Guitar', 1]]);
});

test('a bar’s name goes in it when it fits, and never past the end of the video', () => {
  assert.equal(labelled('Rain', { left: 100, width: 200 }, 900).at, 'in');
  assert.equal(labelled('Rain', { left: 100, width: 10 }, 900).at, 'after');
  const last = labelled('Rain', { left: 880, width: 10 }, 900);
  assert.equal(last.at, 'before');
  assert.ok(last.from < 880 && last.to === 890);
});

test('a dial says which kind of thing it sets', () => {
  assert.throws(() => parseDials('{"pace":{"label":"Pace","value":1,"min":0,"max":2,"step":1}}'), /pace.*Shots, Moves, Sounds/);
  assert.equal(Object.keys(parseDials('{"back":{"label":"Draw back","at":0,"for":1,"from":0,"until":2}}')).length, 1);
});

test('times are marked far enough apart to read, however long the video or close the view', () => {
  assert.deepEqual(ticksOf(3, 100), [0, 1, 2, 3]);
  assert.deepEqual(ticksOf(90, 10).slice(0, 3), [0, 10, 20]);
  assert.deepEqual([clock(4), clock(0.25), clock(65)], ['4s', '0.25s', '1:05']);
});

test('a shot whose length is a dial can be trimmed by its end', () => {
  assert.deepEqual(trimsOf('<video class="clip shot" data-duration="3"></video><video class="clip shot" data-duration="{length}"></video><video id="last" class="clip shot" data-duration="{end-start}"></video>'), { 'shot-2': { dial: 'length', whole: true }, last: { dial: 'end', whole: false } });
});

test('an edit can ask for a sum of dials, or for a move as the seconds it runs between', () => {
  const set: Dials = { start: { label: 'Start', group: 'Shots', value: 0.9, min: 0, max: 2, step: 0.1 }, end: { label: 'End', group: 'Shots', value: 13.4, min: 9, max: 13.4, step: 0.1 }, roof: { label: 'In to the roof', in: 'shot-4', at: 0.7, for: 1.4, from: 0, until: 6 } };
  const html = withDials('<head></head><video data-duration="{end-start}" data-from="wall+{start+0.3}" data-view-over="{roof}" src="tap-{1-5}.wav">', set);
  assert.match(html, /data-duration="12.5" data-from="wall\+1.2" data-view-over="0.7 2.1" src="tap-\{1-5\}.wav"/);
});

test('a video finds its edit from where it is, and never outside its prototype', () => {
  assert.equal(editAt('launch/hook.otio', '../videos/_film/launch/hero/wide'), 'videos/_film/launch/hero/wide');
  assert.equal(editAt('videos/hero.otio', '_film/launch/hero/wide'), 'videos/_film/launch/hero/wide');
  assert.equal(editAt('videos/hero.otio', '../../other/_film/launch/hero/wide'), undefined);
});

test('a new video is one that can be read, and says where its edit goes under any name', () => {
  const made = type.template!('Launch clip.otio');
  assert.deepEqual(problemsOf(made), []);
  assert.equal(parseVideo(made)!.edit, '_film/launch-clip/screen');
  assert.equal(folderFor('…'), 'video');
});

test('finishing a video adds its version, which is current from then on', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'video-'));
  const file = path.join(dir, 'hero.otio');
  const read = () => parseVideo(fs.readFileSync(file, 'utf8'))!;
  fs.writeFileSync(file, newVideo('hero', '_film/hero/wide'));
  addVersion(file, { name: 'v01' });
  addVersion(file, { name: 'v02', note: 'Slower' });
  assert.deepEqual(read().versions, [{ name: 'v01' }, { name: 'v02', note: 'Slower' }]);
  fs.writeFileSync(file, writeVideo(fs.readFileSync(file, 'utf8'), { ...read(), current: 'v01' }));
  addVersion(file, { name: 'v03' });
  assert.equal(currentOf(read())!.name, 'v03');
  fs.rmSync(dir, { recursive: true });
});

test('a version saved by hand waits to be finished, and the one before keeps how it was saved', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'video-'));
  const file = path.join(dir, 'hero.otio');
  const read = () => parseVideo(fs.readFileSync(file, 'utf8'))!;
  const write = (video: ReturnType<typeof read>) => fs.writeFileSync(file, writeVideo(fs.readFileSync(file, 'utf8'), video));
  fs.writeFileSync(file, newVideo('hero', '_film/hero/wide'));
  addVersion(file, { name: 'v01' });
  // Finished as it's set, so there's nothing for it to keep.
  write(savedAsNew(read(), 'v02', { length: 7 }, { length: 9 }));
  assert.deepEqual(read().versions, [{ name: 'v01' }, { name: 'v02', finished: false, setting: { length: 7 } }]);
  assert.equal(currentOf(read())!.name, 'v01');
  // The edit's files may have been set since, by whoever makes the video.
  write(savedAsNew(savedIn(read(), 'v02', { length: 6 }), 'v03', { length: 5 }, { length: 6.5 }));
  assert.deepEqual(read().versions.map(({ setting }) => setting), [undefined, { length: 6.5 }, { length: 5 }]);
  addVersion(file, { name: 'v03', note: 'Shorter' });
  assert.deepEqual(read().versions.at(-1), { name: 'v03', note: 'Shorter' });
  assert.equal(currentOf(read())!.name, 'v03');
  assert.equal(read().versions[1]!.finished, false);
  // Changed by hand since it was finished: the next one finished has that.
  write(savedIn(read(), 'v03', { length: 4 }));
  addVersion(file, { name: 'v04' });
  assert.deepEqual(read().versions.slice(2), [{ name: 'v03', note: 'Shorter' }, { name: 'v04' }]);
  assert.match(problemsOf(writeVideo(fs.readFileSync(file, 'utf8'), { ...read(), current: 'v02' }))[0]!, /finished versions/);
  fs.rmSync(dir, { recursive: true });
});

test('a video’s rounds are its own, the newest first', () => {
  const round = { stage: 'final cut' as const, shape: 'wide', script: '' };
  const rounds = roundsOf({ 'hero-v02': round, 'hero-v10': round, 'hero-tall-v01': round, 'one-hero-v11': round }, 'hero');
  assert.deepEqual(rounds.map(({ version }) => version), ['v10', 'v02']);
  assert.deepEqual([versionAfter(rounds[0]?.version), versionAfter()], ['v11', 'v01']);
});
