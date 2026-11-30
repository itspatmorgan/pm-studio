import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prototypeLiteralProblems, prototypeLiterals } from './prototype-literals.js';

test('strings, templates and patterns that name Prototypes count; comments and other words do not', () => {
  const source = `
    // src/prototypes/<person>/ in a comment doesn't count
    /* nor '/prototypes/' here */
    const a = 'prototypes';
    const b = path.join(root, 'src/prototypes', key);
    const c = \`/prototypes/\${id}\`;
    const d = /^\\/prototypes\\//;
    const e = 'prototype-links';
    const f = 'Prototypes are fun';
    import x from '@/platform/modules/prototypes/lib';
    export { y } from '../modules/prototypes/y.ts';
    const z = await import('../modules/prototypes/z.ts');
  `;
  assert.equal(prototypeLiterals(source, 'file.js'), 4);
});

test('the list only shrinks: a file may not name Prototypes more than listed, and a lower count must be written down', () => {
  assert.deepEqual(prototypeLiteralProblems({ 'a.ts': 1 }, { 'a.ts': 1 }), []);
  assert.match(
    prototypeLiteralProblems({ 'a.ts': 2 }, { 'a.ts': 1 })[0],
    /a\.ts names Prototypes in 2 strings \(1 allowed\)/,
  );
  assert.match(prototypeLiteralProblems({ 'new.ts': 1 }, {})[0], /new\.ts names Prototypes/);
  assert.match(prototypeLiteralProblems({}, { 'a.ts': 1 })[0], /a\.ts now names Prototypes 0 times: lower it/);
});
