import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderExtensionReference, withExtensionReference } from './extension-reference.js';
import { EXTENSION_POINTS } from '../../core/modules/extension-points.ts';

test('the reference lists every point in the inventory, with where it runs and its status', () => {
  const reference = renderExtensionReference();
  for (const [group, points] of Object.entries(EXTENSION_POINTS)) {
    assert.match(reference, new RegExp(`### ${group.replace(/[()]/g, '\\$&')}`));
    for (const [name, point] of Object.entries(points))
      assert.ok(reference.includes(`| \`${name}\` | ${point.runs} | ${point.status} |`), `${group}: ${name}`);
  }
});

test('the reference replaces only what is between its markers', () => {
  const blank = renderExtensionReference({});
  const [start, end] = [blank.split('\n')[0], blank.split('\n').at(-1)];
  const text = `before\n${start}\nstale\n${end}\nafter\n`;
  const next = withExtensionReference(text);
  assert.ok(next.startsWith('before\n') && next.endsWith('\nafter\n'));
  assert.ok(!next.includes('stale'));
  assert.equal(withExtensionReference(next), next);
});

test('a reference file without its markers is an error that names them', () => {
  const result = withExtensionReference('no markers here');
  assert.ok(result instanceof Error);
  assert.match(result.message, /extension-points:start/);
});
