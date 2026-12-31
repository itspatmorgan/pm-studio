import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readAdjust, withAdjusted } from './adjust.ts';
import { readDeclaration } from '../declaration.ts';

const source = `export const visual = defineVisual({
  format: 'cover',
  // How dense it is.
  adjust: {
    lines: { group: 'Lines', label: 'How many', value: 54, min: 20, max: 90, step: 1 }, // counted
    tilt: { group: 'Lines', label: 'Tilt', value: -2.5, min: -10, max: 10, step: 0.5 },
    paper: { group: 'Paper', label: 'Color', value: 'sand', options: { sand: 'Sand', night: 'Night' } },
  },
  note: 'Denser',
});
`;

test('reads what a version lets someone adjust, beside what it declares', () => {
  const adjust = readAdjust(source)!;
  assert.equal(adjust.lines!.value, 54);
  assert.equal(adjust.tilt!.value, -2.5);
  assert.equal(adjust.paper!.value, 'sand');
  assert.equal(readDeclaration(source)?.note, 'Denser');
  assert.equal(readAdjust("defineVisual({ format: 'cover' })"), undefined);
});

test('sets values in place, and leaves the rest as written', () => {
  const set = withAdjusted(source, { lines: 60, tilt: -4, paper: 'night' });
  assert.equal(
    set,
    source
      .replace('value: 54', 'value: 60')
      .replace('value: -2.5', 'value: -4')
      .replace("value: 'sand'", "value: 'night'"),
  );
  assert.equal(withAdjusted(set, { lines: 54, tilt: -2.5, paper: 'sand' }), source);
});

test('refuses what an adjustment cannot take', () => {
  assert.throws(() => withAdjusted(source, { lines: 200 }), /from 20 to 90/);
  assert.throws(() => withAdjusted(source, { paper: 'toString' }), /one of its options/);
  assert.throws(() => withAdjusted(source, { constructor: 1 }), /no adjustment/);
  assert.throws(() => readAdjust('defineVisual({ adjust: { a: { value: COUNT } } })'), /plain numbers/);
  assert.throws(() => readAdjust("defineVisual({ adjust: { a: { group: 'A', label: 'B', value: 1 } } })"), /min/);
});
