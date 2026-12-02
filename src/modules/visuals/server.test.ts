// Visuals' routes, run the way the dev server runs them (#studio/server), in a made-up studio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { callRoute } from '#studio/server';
import routes from './server.ts';
import build from './build.ts';

const ADA = { key: 'ada', id: 'a'.repeat(16), role: 'admin' as const };
const SAM = { key: 'sam', id: 's'.repeat(16), role: 'contributor' as const };
const section = { folder: 'src/visuals', owns: ['featured.json', 'families/'] };

function studio() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'visuals-routes-'));
  fs.mkdirSync(path.join(root, section.folder), { recursive: true });
  return root;
}
const call = (root: string, asker: typeof ADA | typeof SAM, name: string, body: object) =>
  callRoute(routes, name, { root, section, asker, body });
const read = (root: string, file: string) => fs.readFileSync(path.join(root, section.folder, file), 'utf8');

test('a contributor starts a project they maintain, and adds a visual to it', async () => {
  const root = studio();
  const made = await call(root, SAM, 'create', { title: 'Launch', line: 'The launch', systemId: null });
  assert.equal(made.status, 200);
  const { project, studioId } = made.body as { project: string; studioId: string };
  const meta = JSON.parse(read(root, `${project}/meta.json`));
  assert.deepEqual([meta.maintainers, meta.ownerContributorId, meta.studioId], [['sam'], SAM.id, studioId]);

  const visual = await call(root, SAM, 'create-visual', {
    item: studioId,
    name: 'Hero',
    family: 'project-card',
    format: 'board-card',
  });
  assert.equal(visual.status, 200);
  assert.match(read(root, `${project}/hero/v01.tsx`), /defineVisual\(\{ format: 'board-card', family: 'project-card' \}\)/);

  // Someone who doesn't maintain it can't add to it.
  const refused = await call(root, ADA, 'create-visual', {
    item: studioId,
    name: 'Other',
    family: 'project-card',
    format: 'board-card',
  });
  assert.equal(refused.status, 403);
});

test('picking a version puts the visual’s previous pick back in the running', async () => {
  const root = studio();
  const { body } = await call(root, SAM, 'create', { title: 'Picks', line: '', systemId: null });
  const { project, studioId } = body as { project: string; studioId: string };
  const ids = ['a'.repeat(16), 'b'.repeat(16)];
  fs.mkdirSync(path.join(root, section.folder, project, 'hero'));
  ids.forEach((id, i) =>
    fs.writeFileSync(
      path.join(root, section.folder, project, 'hero', `v0${i + 1}.tsx`),
      `/** @studio-id ${id} */\nexport const visual = defineVisual({ format: 'board-card', family: 'project-card'${i === 0 ? ", status: 'selected'" : ''} });\n`,
    ),
  );
  const picked = await call(root, SAM, 'record', { item: studioId, version: ids[1], status: 'selected' });
  assert.equal(picked.status, 200);
  assert.doesNotMatch(read(root, `${project}/hero/v01.tsx`), /status/);
  assert.match(read(root, `${project}/hero/v02.tsx`), /status: 'selected'/);
});

test('only Admins change what the front page features', async () => {
  const root = studio();
  const { body } = await call(root, SAM, 'create', { title: 'Board', line: '', systemId: null });
  const { project } = body as { project: string };
  const version = 'c'.repeat(16);
  fs.mkdirSync(path.join(root, section.folder, project, 'hero'));
  fs.writeFileSync(path.join(root, section.folder, project, 'hero', 'v01.tsx'), `/** @studio-id ${version} */\n`);

  assert.equal((await call(root, SAM, 'featured', { op: 'add', version })).status, 403);
  assert.equal((await call(root, ADA, 'featured', { op: 'add', version })).status, 200);
  assert.deepEqual(JSON.parse(read(root, 'featured.json')), { formatVersion: 1, featured: [{ visual: version }] });
  const edited = await call(root, ADA, 'featured', { op: 'edit', version, words: { title: 'Hello', links: null } });
  assert.equal(edited.status, 200);
  assert.equal(JSON.parse(read(root, 'featured.json')).featured[0].title, 'Hello');
  assert.equal((await call(root, ADA, 'featured', { op: 'move', version, by: 2 })).status, 400);
});

test('the build names each version and gives its format, for embeds and canvases', async () => {
  const root = studio();
  const made = await call(root, SAM, 'create', { title: 'Launch', line: 'The launch', systemId: null });
  const { project, studioId } = made.body as { project: string; studioId: string };
  await call(root, SAM, 'create-visual', { item: studioId, name: 'Missed threats', family: 'project-card', format: 'board-card' });
  const version = /@studio-id (\w+)/.exec(read(root, `${project}/missed-threats/v01.tsx`))![1]!;
  const quiet = { log() {}, warn() {}, error() {} };
  const result = build.manifest!({ root, enabled: ['visuals'], out: quiet });
  assert.deepEqual(result.describes?.[version], {
    label: 'Missed Threats · v01',
    size: { name: 'Card tile', width: 800, height: 450 },
  });
});

test('a version drawn at several formats lists them, and the build refuses one its family does not use', async () => {
  const root = studio();
  const { body } = await call(root, SAM, 'create', { title: 'Formats', line: '', systemId: null });
  const { project } = body as { project: string };
  const write = (name: string, id: string, also: string) =>
    fs.writeFileSync(
      path.join(root, section.folder, project, 'art', `${name}.tsx`),
      `/** @studio-id ${id} */\nexport const visual = defineVisual({ format: 'board-card', alsoAt: [${also}], family: 'project-card' });\n`,
    );
  // This studio's edit of the built-in project card: another format, the built-in recipe kept.
  fs.mkdirSync(path.join(root, section.folder, 'families'));
  fs.writeFileSync(path.join(root, section.folder, 'families', 'project-card.md'), '---\nformats: [board-card, board-square]\n---\n');
  fs.mkdirSync(path.join(root, section.folder, project, 'art'));
  write('v01', 'c'.repeat(16), "'board-square'");
  const problems: string[] = [];
  const out = { log() {}, warn() {}, error: (m: string) => problems.push(m) };
  const good = build.manifest!({ root, enabled: ['visuals'], out });
  assert.equal(good.errors, 0, problems.join('\n'));
  assert.deepEqual(good.data!.visuals[0]!.versions[0]!.formats, ['board-card', 'board-square']);
  write('v02', 'd'.repeat(16), "'slide', 'board-card'");
  const bad = build.manifest!({ root, enabled: ['visuals'], out });
  assert.equal(bad.errors, 2);
  assert.match(problems.join('\n'), /slide, which the project-card family doesn/);
  assert.match(problems.join('\n'), /names board-card twice/);
});

test('export draws only from a studio on this computer, and needs something to draw in a file type it writes', async () => {
  const root = studio();
  const elsewhere = await call(root, SAM, 'export', { what: ['ade'], type: 'webp', scale: 1, dark: false, base: 'https://studio.example.com/' });
  assert.equal(elsewhere.status, 400);
  assert.match(String((elsewhere.body as { error?: string }).error), /on your computer/);
  const nothing = await call(root, SAM, 'export', { what: [], type: 'webp', scale: 1, dark: false, base: 'http://localhost:5173/' });
  assert.equal(nothing.status, 400);
  const odd = await call(root, SAM, 'export', { what: ['../../etc'], dark: false, base: 'http://localhost:5173/' });
  assert.equal(odd.status, 400);
  const gif = await call(root, SAM, 'export', { what: ['ade'], type: 'gif', scale: 1, dark: false, base: 'http://localhost:5173/' });
  assert.match(String((gif.body as { error?: string }).error), /WebP, JPEG or PNG/);
  const huge = await call(root, SAM, 'export', { what: ['ade'], type: 'png', scale: 3, dark: false, base: 'http://localhost:5173/' });
  assert.equal(huge.status, 400);
});

test('Admins edit a built-in kind by copying it into the studio, and add their own', async () => {
  const root = studio();
  const refused = await call(root, SAM, 'family', { op: 'edit', id: 'feature-art' });
  assert.equal(refused.status, 403);
  const edited = await call(root, ADA, 'family', { op: 'edit', id: 'feature-art' });
  assert.deepEqual(edited.body, { file: 'src/visuals/families/feature-art.md' });
  assert.match(read(root, 'families/feature-art.md'), /^---\nlabel: Feature art/);
  // Editing again leaves the studio's file as it is.
  fs.writeFileSync(path.join(root, section.folder, 'families', 'feature-art.md'), '---\ndescription: Ours.\n---\n');
  await call(root, ADA, 'family', { op: 'edit', id: 'feature-art' });
  assert.match(read(root, 'families/feature-art.md'), /Ours/);
  const added = await call(root, ADA, 'family', { op: 'add', label: 'Launch graphic', short: 'Launch', formats: ['share-card'] });
  assert.deepEqual(added.body, { file: 'src/visuals/families/launch-graphic.md' });
  const again = await call(root, ADA, 'family', { op: 'add', label: 'Feature art', short: 'Art', formats: ['share-card'] });
  assert.equal(again.status, 400);
  const quiet = { log() {}, warn() {}, error() {} };
  const families = build.manifest!({ root, enabled: ['visuals'], out: quiet }).data!.families;
  const art = families.find(f => f.id === 'feature-art')!;
  assert.equal(art.source, 'edited');
  assert.equal(art.description, 'Ours.');
  assert.equal(art.recipe, 'src/modules/visuals/families/feature-art.md');
  assert.match(art.text, /Compose it/);
  assert.equal(families.find(f => f.id === 'launch-graphic')!.source, 'added');
});
