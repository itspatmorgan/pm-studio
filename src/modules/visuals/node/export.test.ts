// What an export draws, what it names the files and how it encodes them, without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { chooseVersions, fileName, planExport, type ExportSettings } from '../exportPlan.ts';
import { encode } from './export.ts';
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
  type: 'project-card',
  versions: [version('a', 1), picked],
  selected: picked,
};
const scene: Visual = { ...card, id: 'ade/scenes/hero', folder: 'scenes/hero', versions: [version('c', 1)], selected: null };
const index: VisualsContribution = {
  projects: [{ studioId: 'p'.repeat(16), id: 'ade', title: 'ADÉ', line: '', visuals: [card.id, scene.id] }],
  visuals: [card, scene],
  types: [],
  featured: [],
};
const webp: ExportSettings = { type: 'webp', scale: 1, dark: false };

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

test('a file is named by its visual, its version unless it is the pick, its size, theme, scale and type', () => {
  assert.equal(fileName(card, picked, webp), 'card-800x450.webp');
  assert.equal(fileName(card, card.versions[0]!, { type: 'png', scale: 2, dark: true }), 'card-v01-800x450-dark@2x.png');
  assert.equal(fileName(scene, scene.versions[0]!, { ...webp, type: 'jpeg' }), 'scenes-hero-v01-800x450.jpg');
});

test('a version drawn at several formats plans a file for each, at its size', () => {
  const art = { ...picked, format: 'share-card' as const, formats: ['share-card' as const, 'social-portrait' as const] };
  const visual: Visual = { ...card, id: 'brand/art', folder: 'art', versions: [art], selected: art };
  const plan = planExport({ ...index, visuals: [visual] }, ['brand/art'], { ...webp, scale: 2 });
  assert.deepEqual(
    plan.files.map(f => [f.name, f.width, f.height]),
    [
      ['art-share-card-1200x630@2x.webp', 2400, 1260],
      ['art-social-portrait-1080x1350@2x.webp', 2160, 2700],
    ],
  );
});

test('each type is encoded as itself, without metadata, and WebP is smaller than PNG', async () => {
  // A soft gradient with text-like edges, the visual type of image a visual is.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><defs><linearGradient id="g"><stop offset="0" stop-color="#f4efe8"/><stop offset="1" stop-color="#c98a5a"/></linearGradient></defs><rect width="400" height="240" fill="url(#g)"/><rect x="40" y="40" width="200" height="16" fill="#1a1a1a"/></svg>`;
  const capture = await sharp(Buffer.from(svg)).withMetadata({ exif: { IFD0: { Copyright: 'x' } } }).png().toBuffer();
  const sizes: Record<string, number> = {};
  for (const type of ['webp', 'jpeg', 'png'] as const) {
    const out = await encode(capture, type);
    const meta = await sharp(out).metadata();
    assert.equal(meta.format, type);
    assert.equal(meta.width, 400);
    assert.equal(meta.exif, undefined);
    sizes[type] = out.length;
  }
  assert.ok(sizes.webp! < sizes.png!, `WebP ${sizes.webp} should be smaller than PNG ${sizes.png}`);
});
