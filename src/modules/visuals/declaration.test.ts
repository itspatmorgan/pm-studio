import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDeclaration, withDeclared } from './declaration.ts';

const one = "export const visual = defineVisual({ format: 'scene', family: 'case-study-scene' });\n";
const many = "export const visual = defineVisual({\n  format: 'board-wide',\n  family: 'feature-art',\n  loop: { seconds: 8 },\n  still: 2.5,\n});\n";

test('reads what a version declares', () => {
  assert.deepEqual(readDeclaration(many), { format: 'board-wide', family: 'feature-art', status: undefined, direction: undefined, still: 2.5 });
  assert.equal(readDeclaration('export default 1;'), null);
});

test('sets and clears a field in place, and leaves the rest as written', () => {
  const picked = withDeclared(one, 'status', 'selected');
  assert.equal(picked, "export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });\n");
  const directed = withDeclared(picked, 'direction', 'It\'s "closer"\nin');
  assert.equal(readDeclaration(directed)?.direction, 'It\'s "closer"\nin');
  assert.equal(readDeclaration(withDeclared(directed, 'status', 'rejected'))?.status, 'rejected');
  assert.equal(withDeclared(withDeclared(directed, 'status', undefined), 'direction', undefined), one);
  const multi = withDeclared(many, 'status', 'rejected');
  assert.match(multi, /\n {2}status: 'rejected',\n\}\);/);
  assert.equal(withDeclared(multi, 'status', undefined), many);
});

test('refuses a file that declares no visual', () => {
  assert.throws(() => withDeclared('export default 1;', 'status', 'selected'));
});

test('a version names the other formats it is drawn at', () => {
  const source = `export const visual = defineVisual({ format: 'share-card', alsoAt: ['social-portrait', "board-wide"], family: 'feature-art' });`;
  assert.deepEqual(readDeclaration(source)?.alsoAt, ['social-portrait', 'board-wide']);
  assert.equal(readDeclaration(`defineVisual({ format: 'share-card', family: 'feature-art' })`)?.alsoAt, undefined);
});
