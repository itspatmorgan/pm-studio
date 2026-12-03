// What an export draws and what it names the files, without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseVersions, fileName } from './export.ts';
import type { Visual, VisualVersion, VisualsContribution } from '../visuals.ts';

const version = (id: string, n: number, status: VisualVersion['status'] = 'exploring'): VisualVersion => ({
  studioId: id.repeat(16),
  path: `card/v0${n}.tsx`,
  format: 'board-card',
  formats: ['board-card'],
  status,
});
const picked = version('b', 2, 'selected');
const card: Visual = {
  id: 'ade/card',
  project: 'ade',
  projectStudioId: 'p'.repeat(16),
  folder: 'card',
  family: 'project-card',
  versions: [version('a', 1), picked],
  selected: picked,
};
const scene: Visual = { ...card, id: 'ade/scenes/hero', folder: 'scenes/hero', versions: [version('c', 1)], selected: null };
const index: VisualsContribution = {
  projects: [{ studioId: 'p'.repeat(16), id: 'ade', title: 'ADÉ', line: '', visuals: [card.id, scene.id] }],
  visuals: [card, scene],
  families: [],
  featured: [],
};

test('a project exports each pick and names the visuals with none', () => {
  const { chosen, skipped } = chooseVersions(index, ['ade']);
  assert.deepEqual(chosen.map(c => c.version.studioId), [picked.studioId]);
  assert.deepEqual(skipped, [{ visual: 'ade/scenes/hero', reason: 'No pick yet' }]);
  assert.deepEqual(chooseVersions(index, ['p'.repeat(16)]).chosen.length, 1);
});

test('a version’s ID exports that version, picked or not', () => {
  const { chosen } = chooseVersions(index, ['c'.repeat(16)]);
  assert.equal(chosen[0]!.visual.id, 'ade/scenes/hero');
  assert.throws(() => chooseVersions(index, ['nothing']), /Nothing called/);
});

test('a file is named by its visual, its version unless it is the pick, its size, theme and scale', () => {
  assert.equal(fileName(card, picked, 1, false), 'card-800x450.png');
  assert.equal(fileName(card, card.versions[0]!, 2, true), 'card-v01-800x450-dark@2x.png');
  assert.equal(fileName(scene, scene.versions[0]!, 1, false), 'scenes-hero-v01-800x450.png');
});

test('a version drawn at several formats names each file by its format', () => {
  const art = { ...picked, format: 'share-card' as const, formats: ['share-card' as const, 'social-portrait' as const] };
  const visual: Visual = { ...card, id: 'brand/art', folder: 'art', versions: [art], selected: art };
  assert.equal(fileName(visual, art, 1, false), 'art-share-card-1200x630.png');
  assert.equal(fileName(visual, art, 1, false, 'social-portrait'), 'art-social-portrait-1080x1350.png');
});
