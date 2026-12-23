import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readStory } from './declaration.ts';

test('reads a storyboard’s words, order and scenes from its file', () => {
  const source = `export const story = defineStory({
  title: 'It\\'s "one": a story', // a note, with a comma
  /* another: note */
  moments: [
    { scene: 'hero', title: 'Rules, in { braces }', line: "See https://example.com" },
    { title: 'Still to make' },
  ],
});`;
  assert.deepEqual(readStory(source), {
    title: 'It\'s "one": a story',
    moments: [{ scene: 'hero', title: 'Rules, in { braces }', line: 'See https://example.com' }, { title: 'Still to make' }],
  });
});

test('a story that isn’t plain literals, or has no words, isn’t read', () => {
  assert.equal(readStory('export default 1;'), null);
  assert.equal(readStory("defineStory({ title: name, moments: [] })"), null);
  assert.equal(readStory("defineStory({ title: 'One', moments: [{ scene: 'hero' }] })"), null);
});
