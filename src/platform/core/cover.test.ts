// Which file a prototype's card shows (cover.ts). Run with `pnpm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isCoverSetting, resolveCover } from './cover.ts';

const files = [
  { studioId: 'aaaaaaaaaaaaaaaa', fileType: 'document' },
  { studioId: 'bbbbbbbbbbbbbbbb', fileType: 'view' },
  { studioId: 'cccccccccccccccc', fileType: 'screens' },
  { fileType: 'view' },
];

test('auto shows the first view or screen in navigation order', () => {
  assert.equal(resolveCover('auto', files), 'bbbbbbbbbbbbbbbb');
});

test('a picked view or screen is shown', () => {
  assert.equal(resolveCover('cccccccccccccccc', files), 'cccccccccccccccc');
});

test('a picked file that is gone or not a page falls back to auto', () => {
  assert.equal(resolveCover('dddddddddddddddd', files), 'bbbbbbbbbbbbbbbb');
  assert.equal(resolveCover('aaaaaaaaaaaaaaaa', files), 'bbbbbbbbbbbbbbbb');
});

test('null, a missing field, or no pages show no cover', () => {
  assert.equal(resolveCover(null, files), undefined);
  assert.equal(resolveCover(undefined, files), undefined);
  assert.equal(resolveCover('auto', [files[0]]), undefined);
});

test('settings are "auto", a permanent ID, or null', () => {
  for (const ok of ['auto', 'bbbbbbbbbbbbbbbb', null]) assert.ok(isCoverSetting(ok));
  for (const bad of ['first', 'BBBBBBBBBBBBBBBB', 3, undefined, true]) assert.ok(!isCoverSetting(bad));
});
