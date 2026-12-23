import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDeclaration, withDeclared } from './declaration.ts';

const one = "export const visual = defineVisual({ format: 'scene', type: 'case-study-scene' });\n";
const many = "export const visual = defineVisual({\n  format: 'board-wide',\n  type: 'feature-art',\n  loop: { seconds: 8 },\n  still: 2.5,\n});\n";

test('reads what a version declares', () => {
  assert.deepEqual(readDeclaration(many), { format: 'board-wide', type: 'feature-art', status: undefined, direction: undefined, still: 2.5 });
  assert.equal(readDeclaration('export default 1;'), null);
});

test('sets and clears a field in place, and leaves the rest as written', () => {
  const picked = withDeclared(one, 'status', 'selected');
  assert.equal(picked, "export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected' });\n");
  const directed = withDeclared(picked, 'direction', 'It\'s "closer"\nin');
  assert.equal(readDeclaration(directed)?.direction, 'It\'s "closer"\nin');
  assert.equal(readDeclaration(withDeclared(directed, 'status', 'rejected'))?.status, 'rejected');
  assert.equal(withDeclared(withDeclared(directed, 'status', undefined), 'direction', undefined), one);
  const multi = withDeclared(many, 'status', 'rejected');
  assert.match(multi, /\n {2}status: 'rejected',\n\}\);/);
  assert.equal(withDeclared(multi, 'status', undefined), many);
});

test('a published day is read, and stays when the version is no longer picked', () => {
  const live = withDeclared(withDeclared(one, 'published', '2026-12-21'), 'status', 'selected');
  assert.equal(readDeclaration(live)?.published, '2026-12-21');
  assert.equal(readDeclaration(withDeclared(live, 'status', undefined))?.published, '2026-12-21');
});

test('refuses a file that declares no visual', () => {
  assert.throws(() => withDeclared('export default 1;', 'status', 'selected'));
});

test('a version names the other formats it is drawn at', () => {
  const source = `export const visual = defineVisual({ format: 'share-card', alsoAt: ['social-portrait', "board-wide"], type: 'feature-art' });`;
  assert.deepEqual(readDeclaration(source)?.alsoAt, ['social-portrait', 'board-wide']);
  assert.equal(readDeclaration(`defineVisual({ format: 'share-card', type: 'feature-art' })`)?.alsoAt, undefined);
});

test('a film’s addresses are read by format, and picking its version leaves them alone', () => {
  const source = "export const visual = defineVisual({ format: 'video', type: 'reel', film: { video: '/films/a/wide.mp4', 'video-tall': '/films/a/tall.mp4' } });";
  const film = { video: '/films/a/wide.mp4', 'video-tall': '/films/a/tall.mp4' };
  assert.deepEqual(readDeclaration(source)!.film, film);
  const picked = readDeclaration(withDeclared(source, 'status', 'selected'))!;
  assert.deepEqual([picked.status, picked.film], ['selected', film]);
});

test('a version declares where it is live, and the live mark moves like any field', () => {
  const source = "export const visual = defineVisual({ format: 'figure', type: 'live-graphic', status: 'selected', live: 'itspatmorgan.com/work' });";
  assert.equal(readDeclaration(source)?.live, 'itspatmorgan.com/work');
  assert.equal(readDeclaration(withDeclared(source, 'live', undefined))?.live, undefined);
  assert.equal(readDeclaration(withDeclared("defineVisual({ format: 'figure', type: 'live-graphic' })", 'live', 'itspatmorgan.com'))?.live, 'itspatmorgan.com');
});
