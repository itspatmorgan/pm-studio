import assert from 'node:assert/strict';
import test from 'node:test';
import { type Dials, moved, sameSetting, setTo, settingOf, withDials } from './dials.ts';
import { type Clip, type Shown, editAt, idIn, parseFilm, problemsOf, tracksOf, withId, writeFilm } from './film.ts';
import { clock, rowsOf, ticksOf } from './lanes.ts';
import { trimsOf } from './timeline.ts';

const dials: Dials = {
  pull: { label: 'Pull back', at: 1, for: 2, from: 0, until: 4 },
  length: { label: 'Length', value: 10, min: 4, max: 10, step: 0.1 },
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

test('a film is an OpenTimelineIO timeline: notes are markers, and what another editor wrote stays', () => {
  const film = { edit: '_film/launch/hero/wide', kept: [{ name: 'A', set: { length: 7 } }], notes: [] };
  const read = parseFilm(writeFilm(empty, { ...film, notes: [{ id: 'marker-0', at: 2, says: 'Too slow' }, { id: 'n1', at: 1.5, says: 'Hold here', set: { length: 7 } }] }))!;
  assert.deepEqual(read.kept, film.kept);
  assert.deepEqual(read.notes.map(({ at, says }) => [at, says]), [[2, 'Too slow'], [1.5, 'Hold here']]);
  const written = JSON.parse(writeFilm(empty, { ...film, notes: [{ id: 'marker-0', at: 2, says: 'Too slow' }] }));
  assert.deepEqual(written.metadata.resolve, { kept: true });
  assert.equal(written.tracks.markers[0].color, 'GREEN');
  assert.equal(JSON.parse(writeFilm(empty, film)).tracks.markers.length, 0);
});

test('its permanent ID is Studio’s own metadata, and a file that isn’t a film says why', () => {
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

test('shots that show at once take turns on two rows, and a sound that plays often has one', () => {
  const { shots, sounds } = rowsOf([shown('day', 'Video', 0, 3), shown('dusk', 'Video', 2.5, 3), shown('night', 'Video', 5, 3), shown('tap-1', 'Audio', 1, 0.2), shown('sea', 'Audio', 0, 8), shown('tap-2', 'Audio', 1.1, 0.2)]);
  assert.deepEqual(shots.map(row => row.clips.map(clip => clip.name)), [['day', 'night'], ['dusk']]);
  assert.deepEqual(sounds.map(row => [row.name, row.clips.length]), [['Sea', 1], ['Tap', 2]]);
});

test('times are marked far enough apart to read, however long the film or close the view', () => {
  assert.deepEqual(ticksOf(3, 100), [0, 1, 2, 3]);
  assert.deepEqual(ticksOf(90, 10).slice(0, 3), [0, 10, 20]);
  assert.deepEqual([clock(4), clock(0.25), clock(65)], ['4s', '0.25s', '1:05']);
});

test('a shot whose length is a dial can be trimmed by its end', () => {
  assert.deepEqual(trimsOf('<video class="clip shot" data-duration="3"></video><video class="clip shot" data-duration="{length}"></video><video id="last" class="clip shot" data-duration="{end-start}"></video>'), { 'shot-2': { dial: 'length', whole: true }, last: { dial: 'end', whole: false } });
});

test('an edit can ask for a sum of dials, or for a move as the seconds it runs between', () => {
  const set: Dials = { start: { label: 'Start', value: 0.9, min: 0, max: 2, step: 0.1 }, end: { label: 'End', value: 13.4, min: 9, max: 13.4, step: 0.1 }, roof: { label: 'In to the roof', in: 'shot-4', at: 0.7, for: 1.4, from: 0, until: 6 } };
  const html = withDials('<head></head><video data-duration="{end-start}" data-from="wall+{start+0.3}" data-view-over="{roof}" src="tap-{1-5}.wav">', set);
  assert.match(html, /data-duration="12.5" data-from="wall\+1.2" data-view-over="0.7 2.1" src="tap-\{1-5\}.wav"/);
});

test('a film finds its edit from where it is, and never outside its prototype', () => {
  assert.equal(editAt('live-films/hook.otio', '../films/_film/launch/hero/wide'), 'films/_film/launch/hero/wide');
  assert.equal(editAt('films/hero.otio', '_film/launch/hero/wide'), 'films/_film/launch/hero/wide');
  assert.equal(editAt('films/hero.otio', '../../other/_film/launch/hero/wide'), undefined);
});
