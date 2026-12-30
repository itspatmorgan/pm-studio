import assert from 'node:assert/strict';
import { test } from 'node:test';
import { documentHead, withHead } from './head.ts';

const change = (text: string, key: 'title' | 'description', value: string) =>
  withHead(documentHead(text), key, value)
    .sort((a, b) => b.from - a.from)
    .reduce((now, { from, to, insert }) => now.slice(0, from) + insert + now.slice(to), text);

const declared = '---\nstudioId: abc\ntitle: Brief\ndescription: "What: it is"\n---\n\nFirst words.\n';

test('the head ends where the words start', () => {
  const head = documentHead(declared);
  assert.equal(declared.slice(head.to), 'First words.\n');
  assert.deepEqual([head.title, head.description], ['Brief', 'What: it is']);
});

test('an opening heading is the title when it says the same, or when nothing else does', () => {
  const same = '---\ntitle: Brief\n---\n\n# Brief\n\nWords.\n';
  assert.equal(same.slice(documentHead(same).to), 'Words.\n');
  const only = '---\nstudioId: abc\n---\n\n# Start here\n\nWords.\n';
  assert.equal(documentHead(only).title, 'Start here');
  const other = '---\ntitle: Brief\n---\n\n# Something else\n';
  assert.equal(other.slice(documentHead(other).to), '# Something else\n');
});

test('a new title changes every place it is written, and nothing else', () => {
  const both = '---\nstudioId: abc\ntitle: Brief\n---\n\n# Brief\n\nWords.\n';
  assert.equal(
    change(both, 'title', 'A brief: two'),
    '---\nstudioId: abc\ntitle: "A brief: two"\n---\n\n# A brief: two\n\nWords.\n',
  );
  assert.equal(change(declared, 'description', 'Shorter'), declared.replace('"What: it is"', 'Shorter'));
});

test('a document with no words yet keeps a line to write on', () => {
  const empty = '---\ntitle: Brief\n---\n\n';
  assert.equal(empty.slice(documentHead(empty).to), '\n');
});
