// Which files open immersive (immersive.ts). Run with `pnpm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { askedImmersive, isImmersiveSetting, resolveImmersive } from './immersive.ts';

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
