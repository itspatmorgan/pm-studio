import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeText } from './mergeText.ts';

const merged = (base: string, mine: string, theirs: string) => {
  const { changes, kept } = mergeText(base, mine, theirs);
  let text = mine;
  for (const { from, to, insert } of [...changes].reverse()) text = text.slice(0, from) + insert + text.slice(to);
  return { text, kept };
};
const base = 'First paragraph here.\n\nSecond paragraph here.\n\nThird paragraph here.\n';

test('edits in different places both stay', () => {
  const mine = base.replace('First paragraph', 'My first paragraph');
  const theirs = base.replace('Third paragraph here.', 'Third paragraph, rewritten.') + '\nA fourth.\n';
  assert.deepEqual(merged(base, mine, theirs), {
    text: 'My first paragraph here.\n\nSecond paragraph here.\n\nThird paragraph, rewritten.\n\nA fourth.\n',
    kept: 0,
  });
});

test('an edit above moves the ones below', () => {
  const mine = base.replace('Third', 'Last');
  const theirs = 'An opening line.\n\n' + base;
  assert.equal(merged(base, mine, theirs).text, 'An opening line.\n\n' + mine);
});

test('where both changed the same words, the ones typed stay', () => {
  const mine = base.replace('Second', 'Middle');
  const theirs = base.replace('Second', 'Another').replace('Third', 'Last');
  assert.deepEqual(merged(base, mine, theirs), { text: mine.replace('Third', 'Last'), kept: 1 });
});

test('the same edit twice is one edit', () => {
  const both = base.replace('Second', 'Middle');
  assert.deepEqual(merged(base, both, both), { text: both, kept: 0 });
});

test('with nothing typed, the file is taken as it is', () => {
  const theirs = 'All new.\n\nThird paragraph here.\n';
  assert.deepEqual(merged(base, base, theirs), { text: theirs, kept: 0 });
});
