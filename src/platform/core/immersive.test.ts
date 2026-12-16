// Which files open immersive (immersive.ts). Run with `pnpm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  arriveAt,
  askedImmersive,
  isImmersive,
  isImmersiveSetting,
  openFile,
  resolveImmersive,
  toggleImmersive,
} from './immersive.ts';

const files = [{ studioId: 'k7m4p9r2v5w8x3z6' }, { studioId: 'c27fcchhr1jqxt8t' }, {}];

test('a setting is a list of permanent IDs', () => {
  assert.equal(isImmersiveSetting([]), true);
  assert.equal(isImmersiveSetting(['k7m4p9r2v5w8x3z6']), true);
  assert.equal(isImmersiveSetting('k7m4p9r2v5w8x3z6'), false);
  assert.equal(isImmersiveSetting(['street.tsx']), false);
  assert.equal(isImmersiveSetting(null), false);
});

test('only listed files that are there open immersive', () => {
  assert.deepEqual(resolveImmersive(['k7m4p9r2v5w8x3z6', 'zzzzzzzzzzzzzzzz'], files), ['k7m4p9r2v5w8x3z6']);
  assert.deepEqual(resolveImmersive(undefined, files), []);
  assert.deepEqual(resolveImmersive('nonsense', files), []);
});

test('an address asks with ?immersive and declines with ?immersive=0', () => {
  assert.equal(askedImmersive(''), null);
  assert.equal(askedImmersive('?house=abc'), null);
  assert.equal(askedImmersive('?immersive'), true);
  assert.equal(askedImmersive('?house=abc&immersive=1'), true);
  assert.equal(askedImmersive('?immersive=0'), false);
});

const A = 'k7m4p9r2v5w8x3z6';
const B = 'c27fcchhr1jqxt8t';
const listedOnly = { asked: null, listed: true };

test('arriving at a listed file shows it immersive', () => {
  assert.equal(isImmersive(arriveAt(A), A, listedOnly), true);
  assert.equal(isImmersive(arriveAt(A), A, { asked: null, listed: false }), false);
  assert.equal(isImmersive(arriveAt(A), A, { asked: true, listed: false }), true);
  assert.equal(isImmersive(arriveAt(A), A, { asked: false, listed: true }), false);
});

test('a view changing its own address keeps it immersive', () => {
  assert.equal(isImmersive(openFile(arriveAt(A), A), A, listedOnly), true);
});

test('going to another file, even back again, keeps the studio', () => {
  const away = openFile(arriveAt(A), B);
  assert.equal(isImmersive(away, B, listedOnly), false);
  assert.equal(isImmersive(openFile(away, A), A, listedOnly), false);
});

test('the button goes in and out, for the open file only', () => {
  const studio = toggleImmersive(arriveAt(A), A, true);
  assert.equal(isImmersive(studio, A, listedOnly), false);
  const chosen = toggleImmersive(openFile(studio, B), B, false);
  assert.equal(isImmersive(chosen, B, { asked: null, listed: false }), true);
  assert.equal(isImmersive(openFile(chosen, A), A, listedOnly), false);
});

test('no file, nothing to show immersive', () => {
  assert.equal(isImmersive(arriveAt(null), null, { asked: true, listed: true }), false);
});
