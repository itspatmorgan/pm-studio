// What an export draws, what it names the files, and how saved exports are recorded, without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseVersions, fileName } from './export.ts';
import { drawingHash } from './drawing.ts';
import { zip } from './zip.ts';
import { savedProblems, withSaved, withoutSaved, type SavedEntry } from '../saved.ts';
import type { Visual, VisualVersion, VisualsContribution } from '../visuals.ts';

const version = (id: string, n: number, status: VisualVersion['status'] = 'exploring'): VisualVersion => ({
  studioId: id.repeat(16),
  path: `card/v0${n}.tsx`,
  format: 'board-card',
  status,
});
const picked = version('b', 2, 'selected');
const card: Visual = {
  id: 'ade/card',
  project: 'ade',
  projectStudioId: 'p'.repeat(16),
  folder: 'card',
  family: 'project-card',
  versions: [version('a', 1), picked, version('d', 3)],
  selected: picked,
};
const scene: Visual = { ...card, id: 'ade/scenes/hero', folder: 'scenes/hero', versions: [version('c', 1), version('e', 2)], selected: null };
const index: VisualsContribution = {
  projects: [{ studioId: 'p'.repeat(16), id: 'ade', title: 'ADÉ', line: '', visuals: [card.id, scene.id], saved: [] }],
  visuals: [card, scene],
  families: [],
  featured: [],
};

test('a project or visual draws the version its card shows: its pick, or its newest', () => {
  assert.deepEqual(chooseVersions(index, ['ade']).map(c => c.version.studioId), [picked.studioId, 'e'.repeat(16)]);
  assert.equal(chooseVersions(index, ['p'.repeat(16)]).length, 2);
  assert.equal(chooseVersions(index, ['ade', 'ade/card']).length, 2, 'a version is drawn once');
});

test('a version’s ID draws that version, picked or not', () => {
  const [chosen] = chooseVersions(index, ['c'.repeat(16)]);
  assert.equal(chosen!.visual.id, 'ade/scenes/hero');
  assert.throws(() => chooseVersions(index, ['nothing']), /Nothing called/);
});

test('a file is named by its visual, its version, its size, theme and scale', () => {
  assert.equal(fileName(card, picked, 1, 'light'), 'card-v02-800x450.png');
  assert.equal(fileName(card, card.versions[0]!, 2, 'dark'), 'card-v01-800x450-dark@2x.png');
  assert.equal(fileName(scene, scene.versions[0]!, 1, 'light'), 'scenes-hero-v01-800x450.png');
});

test('a drawing’s fingerprint ignores where the version stands and what comes next', () => {
  const source = `export const visual = defineVisual({ format: 'board-card', family: 'project-card' });\nexport default () => null;\n`;
  const picked = source.replace("family: 'project-card'", "family: 'project-card', status: 'selected', direction: 'Bigger'");
  assert.equal(drawingHash(picked), drawingHash(source));
  assert.notEqual(drawingHash(source.replace('null', '<div />')), drawingHash(source));
});

test('the record replaces a file saved again, drops removed files, and says what is wrong', () => {
  const entry = (file: string, scale: 1 | 2 = 1): SavedEntry => ({
    file, version: 'b'.repeat(16), scale, theme: 'light', drawing: '0'.repeat(64), saved: '2026-12-06T12:00:00.000Z', by: null,
  });
  const first = withSaved(undefined, [entry('b.png'), entry('a.png')]);
  assert.deepEqual(first.exports.map(e => e.file), ['a.png', 'b.png']);
  assert.equal(withSaved(first, [entry('a.png', 2)]).exports.find(e => e.file === 'a.png')!.scale, 2);
  assert.deepEqual(withoutSaved(first, ['a.png']).exports.map(e => e.file), ['b.png']);
  assert.deepEqual(savedProblems(first), []);
  assert.equal(savedProblems({ formatVersion: 1, exports: [{ ...entry('a.png'), scale: 3 }] }).length, 1);
  assert.equal(savedProblems({ exports: [] }).length, 1);
});

test('a zip of PNGs lists each one, stored as it is', () => {
  const file = zip([{ name: 'a.png', data: Buffer.from('one') }, { name: 'b.png', data: Buffer.from('two!') }]);
  assert.equal(file.readUInt32LE(0), 0x04034b50);
  assert.equal(file.readUInt16LE(file.length - 22 + 10), 2, 'two entries in the central directory');
  assert.ok(file.includes(Buffer.from('two!')));
});
