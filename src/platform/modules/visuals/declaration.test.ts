import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDeclaration, withDeclared } from './declaration.ts';

const one = "export const visual = defineVisual({ format: 'scene', type: 'product-scene' });\n";
const many = "export const visual = defineVisual({\n  format: 'cover',\n  type: 'article-cover',\n  still: 2.5,\n});\n";

test('reads what a version declares', () => {
  assert.deepEqual(readDeclaration(many), {
    format: 'cover',
    type: 'article-cover',
    still: 2.5,
  });
  assert.equal(readDeclaration('export default 1;'), null);
});

test('sets and clears a field in place, and leaves the rest as written', () => {
  const chosen = withDeclared(one, 'current', true);
  assert.equal(
    chosen,
    "export const visual = defineVisual({ format: 'scene', type: 'product-scene', current: true });\n",
  );
  const noted = withDeclared(chosen, 'note', 'It\'s "closer"\nin');
  assert.equal(readDeclaration(noted)?.note, 'It\'s "closer"\nin');
  assert.equal(readDeclaration(withDeclared(noted, 'note', 'Wider'))?.note, 'Wider');
  assert.equal(withDeclared(withDeclared(noted, 'current', undefined), 'note', undefined), one);
  const multi = withDeclared(many, 'current', true);
  assert.match(multi, /\n {2}current: true,\n\}\);/);
  assert.equal(readDeclaration(multi)?.current, true);
  assert.equal(withDeclared(multi, 'current', undefined), many);
});

test('refuses a file that declares no visual', () => {
  assert.throws(() => withDeclared('export default 1;', 'current', true));
});

test('a version names the other formats it is drawn at', () => {
  const source = `export const visual = defineVisual({ format: 'link-preview', alsoAt: ['social-portrait', "cover"], type: 'article-cover' });`;
  assert.deepEqual(readDeclaration(source)?.alsoAt, ['social-portrait', 'cover']);
  assert.equal(readDeclaration(`defineVisual({ format: 'link-preview', type: 'article-cover' })`)?.alsoAt, undefined);
});

test('a version declares where it is live, and the live mark moves like any field', () => {
  const source =
    "export const visual = defineVisual({ format: 'figure', type: 'interactive-graphic', live: 'example.com/work' });";
  assert.equal(readDeclaration(source)?.live, 'example.com/work');
  assert.equal(readDeclaration(withDeclared(source, 'live', undefined))?.live, undefined);
  assert.equal(
    readDeclaration(
      withDeclared("defineVisual({ format: 'figure', type: 'interactive-graphic' })", 'live', 'example.com'),
    )?.live,
    'example.com',
  );
});
