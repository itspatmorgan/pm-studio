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
const section = { folder: 'src/visuals', owns: ['featured.json'] };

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
    type: 'project-card',
    format: 'board-card',
  });
  assert.equal(visual.status, 200);
  assert.match(read(root, `${project}/hero/v01.tsx`), /defineVisual\(\{ format: 'board-card', type: 'project-card' \}\)/);

  // A type is optional: without one, any format will do. A type the studio doesn't have is refused.
  const plain = await call(root, SAM, 'create-visual', { item: studioId, name: 'Sketch', type: null, format: 'slide' });
  assert.equal(plain.status, 200);
  assert.match(read(root, `${project}/sketch/v01.tsx`), /defineVisual\(\{ format: 'slide' \}\)/);
  const unknown = await call(root, SAM, 'create-visual', { item: studioId, name: 'Odd', type: 'poster', format: 'slide' });
  assert.equal(unknown.status, 400);

  // Someone who doesn't maintain it can't add to it.
  const refused = await call(root, ADA, 'create-visual', {
    item: studioId,
    name: 'Other',
    type: 'project-card',
    format: 'board-card',
  });
  assert.equal(refused.status, 403);
});

// A prototype of sam's, as the platform makes one, and the routes with prototypes on, as the dev server runs them.
function prototype(root: string) {
  const id = 'p'.repeat(16);
  const dir = path.join(root, 'src/prototypes/sam/launch');
  fs.mkdirSync(path.join(root, 'contributors'));
  fs.writeFileSync(path.join(root, 'contributors/sam.json'), JSON.stringify({ formatVersion: 1, studioId: SAM.id, name: 'Sam', github: '', email: '', preferences: { onboarding: { welcomeDismissed: false } } }));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ formatVersion: 1, studioId: id, ownerContributorId: SAM.id, title: 'Launch' }));
  return { id, dir, call: (asker: typeof ADA | typeof SAM, name: string, body: object) => callRoute(routes, name, { root, section, prototypes: true, asker, body: { item: id, ...body } }) };
}
const KAI = { key: 'kai', id: 'k'.repeat(16), role: 'contributor' as const };

test('a visual in a prototype is its owner’s to make and pick, and the build reports it as one artifact', async () => {
  const root = studio();
  const { id, dir, call: ask } = prototype(root);
  // A prototype's own numbered views aren't visuals.
  fs.mkdirSync(path.join(dir, 'early'));
  fs.writeFileSync(path.join(dir, 'early/v01.tsx'), `/** @studio-id ${'e'.repeat(16)} */\nexport default () => null;\n`);
  const make = { name: 'Hero', type: 'project-card', format: 'board-card' };
  assert.equal((await ask(KAI, 'create-visual', make)).status, 403);
  const made = await ask(SAM, 'create-visual', make);
  assert.deepEqual(made.body, { visual: 'src/prototypes/sam/launch/hero', version: (made.body as { version: string }).version, path: 'hero/v01.tsx' });
  const { version } = made.body as { version: string };
  assert.equal((await ask(SAM, 'record', { version, status: 'selected' })).status, 200);

  const problems: string[] = [];
  const built = build.manifest!({ root, enabled: ['visuals'], out: { log() {}, warn() {}, error: (m: unknown) => void problems.push(String(m)) } });
  assert.deepEqual(problems, []);
  assert.deepEqual(built.data.visuals.map(v => [v.id, v.project, v.projectStudioId]), [['sam/launch/hero', 'sam/launch', id]]);
  assert.deepEqual(built.folders, {
    [id]: [{ path: 'hero', lead: version, label: 'Card · Hero', description: 'Project card · 800×450', standing: 'Picked v01 · 1 version' }],
  });
  assert.equal(built.covers![0]!.item, id);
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
      `/** @studio-id ${id} */\nexport const visual = defineVisual({ format: 'board-card', type: 'project-card'${i === 0 ? ", status: 'selected'" : ''} });\n`,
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

test('the front page features a prototype file, which is arranged and edited like a visual', async () => {
  const root = studio();
  const [prototypeId, view, other] = ['d'.repeat(16), 'e'.repeat(16), 'f'.repeat(16)];
  const dir = path.join(root, 'src/prototypes/ada/clock');
  fs.mkdirSync(dir, { recursive: true });
  const meta = (status?: string) => fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ studioId: prototypeId, title: 'Clock', ...(status && { status }) }));
  meta();
  fs.writeFileSync(path.join(dir, 'clock.tsx'), `/** @studio-id ${view} */\n`);
  fs.writeFileSync(path.join(dir, 'night.screen'), JSON.stringify({ address: '/systems', studioId: other }));
  const size = { width: 1440, height: 900 };
  const files = [view, other].map(id => ({ file: `/prototypes/${prototypeId}/artifacts/${id}`, size }));
  fs.mkdirSync(path.join(root, section.folder), { recursive: true });
  fs.writeFileSync(path.join(root, section.folder, 'featured.json'), JSON.stringify({ formatVersion: 1, featured: files }));

  const problems: string[] = [];
  const build_ = () => {
    problems.length = 0;
    return build.manifest!({ root, enabled: ['visuals'], out: { log() {}, warn() {}, error: (m: unknown) => void problems.push(String(m)) } });
  };
  const first = build_();
  assert.deepEqual(problems, []);
  assert.equal(first.data.featured[0]!.title, 'Clock');
  assert.deepEqual(first.data.featured[0]!.links, [{ label: 'Open the prototype', href: files[0]!.file }]);

  assert.equal((await call(root, ADA, 'featured', { op: 'edit', version: view, words: { title: 'Tide' } })).status, 200);
  assert.equal((await call(root, ADA, 'featured', { op: 'move', version: view, by: 1 })).status, 200);
  assert.deepEqual(JSON.parse(read(root, 'featured.json')).featured, [files[1], { ...files[0], title: 'Tide' }]);

  // The published site leaves an archived prototype out, so the board can't lead to one.
  meta('archived');
  build_();
  assert.equal(problems.length, 2);
  assert.equal((await call(root, ADA, 'featured', { op: 'remove', version: view })).status, 200);
  assert.equal(JSON.parse(read(root, 'featured.json')).featured.length, 1);
});

test('an archived project stays in a running studio and leaves the published one', async () => {
  const root = studio();
  const { body } = await call(root, SAM, 'create', { title: 'Old work', line: '', systemId: null });
  const file = path.join(root, section.folder, (body as { project: string }).project, 'meta.json');
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), status: 'archived' }));
  const projects = (deploy: boolean) =>
    build.manifest!({ root, enabled: ['visuals'], deploy, out: { log() {}, warn() {}, error() {} } }).data.projects.length;
  assert.equal(projects(false), 1);
  assert.equal(projects(true), 0);
});

test('the build names each version and gives its format, for embeds and canvases', async () => {
  const root = studio();
  const made = await call(root, SAM, 'create', { title: 'Launch', line: 'The launch', systemId: null });
  const { project, studioId } = made.body as { project: string; studioId: string };
  await call(root, SAM, 'create-visual', { item: studioId, name: 'Missed threats', type: 'project-card', format: 'board-card' });
  const version = /@studio-id (\w+)/.exec(read(root, `${project}/missed-threats/v01.tsx`))![1]!;
  const quiet = { log() {}, warn() {}, error() {} };
  const result = build.manifest!({ root, enabled: ['visuals'], out: quiet });
  assert.deepEqual(result.describes?.[version], {
    label: 'Missed Threats · v01',
    size: { name: 'Card tile', width: 800, height: 450 },
  });
});

test('a version drawn at several formats lists them, and the build refuses one its visual type does not use', async () => {
  const root = studio();
  const { body } = await call(root, SAM, 'create', { title: 'Formats', line: '', systemId: null });
  const { project } = body as { project: string };
  const write = (name: string, id: string, also: string) =>
    fs.writeFileSync(
      path.join(root, section.folder, project, 'art', `${name}.tsx`),
      `/** @studio-id ${id} */\nexport const visual = defineVisual({ format: 'board-wide', alsoAt: [${also}], type: 'article-cover' });\n`,
    );
  fs.mkdirSync(path.join(root, section.folder, project, 'art'));
  write('v01', 'c'.repeat(16), "'social-portrait'");
  const problems: string[] = [];
  const out = { log() {}, warn() {}, error: (m: string) => problems.push(m) };
  const good = build.manifest!({ root, enabled: ['visuals'], out });
  assert.equal(good.errors, 0, problems.join('\n'));
  assert.deepEqual(good.data!.visuals[0]!.versions[0]!.formats, ['board-wide', 'social-portrait']);
  write('v02', 'd'.repeat(16), "'slide', 'board-wide'");
  const bad = build.manifest!({ root, enabled: ['visuals'], out });
  assert.equal(bad.errors, 2);
  assert.match(problems.join('\n'), /slide, which the article-cover type doesn/);
  assert.match(problems.join('\n'), /names board-wide twice/);
});

test('a visual has at most one live version, and the build lists it beside the pick', async () => {
  const root = studio();
  const { body } = await call(root, SAM, 'create', { title: 'Live', line: '', systemId: null });
  const { project } = body as { project: string };
  fs.mkdirSync(path.join(root, section.folder, project, 'art'));
  const write = (name: string, id: string, rest: string) =>
    fs.writeFileSync(
      path.join(root, section.folder, project, 'art', `${name}.tsx`),
      `/** @studio-id ${id} */\nexport const visual = defineVisual({ format: 'board-wide', type: 'article-cover'${rest} });\n`,
    );
  write('v01', 'e'.repeat(16), ", live: 'itspatmorgan.com'");
  write('v02', 'f'.repeat(16), ", status: 'selected'");
  const problems: string[] = [];
  const out = { log() {}, warn() {}, error: (m: string) => problems.push(m) };
  const good = build.manifest!({ root, enabled: ['visuals'], out });
  assert.equal(good.errors, 0, problems.join('\n'));
  const visual = good.data!.visuals[0]!;
  assert.equal(visual.live?.path, 'art/v01.tsx');
  assert.equal(visual.live?.live, 'itspatmorgan.com');
  assert.equal(visual.selected?.path, 'art/v02.tsx');
  write('v02', 'f'.repeat(16), ", status: 'selected', live: 'itspatmorgan.com'");
  const bad = build.manifest!({ root, enabled: ['visuals'], out });
  assert.equal(bad.errors, 1);
  assert.match(problems.join('\n'), /more than one live version \(v01\.tsx, v02\.tsx\)/);
});

test('exports draw only from a studio on this computer, and need something to draw', async () => {
  const root = studio();
  const version = 'v'.repeat(16);
  const valid = { versions: [version], type: 'webp', scales: [1], themes: ['light'], base: 'http://localhost:5173/' };
  const elsewhere = await call(root, SAM, 'download', { ...valid, base: 'https://studio.example.com/' });
  assert.equal(elsewhere.status, 400);
  assert.match(String((elsewhere.body as { error?: string }).error), /on your computer/);
  for (const odd of [{ versions: [] }, { versions: ['../../etc'] }, { type: 'gif' }, { scales: [3] }, { scales: [] }, { themes: ['sepia'] }]) {
    const answer = await call(root, SAM, 'download', { ...valid, ...odd });
    assert.equal(answer.status, 400, JSON.stringify(odd));
  }
});

test('saving to the cloud needs Media: without it, save refuses before drawing anything', async () => {
  const root = studio();
  const { body } = await call(root, SAM, 'create', { title: 'Offline', line: '', systemId: null });
  const { project, studioId } = body as { project: string; studioId: string };
  // A version that doesn't exist: had the route drawn first, it would have failed on it instead.
  const request = { item: studioId, versions: ['v'.repeat(16)], type: 'png', scales: [1], themes: ['light'], base: 'http://localhost:5173/' };
  const answer = await callRoute(routes, 'save', { root, section, asker: SAM, body: request, enabled: ['visuals'] });
  assert.equal(answer.status, 409);
  assert.match((answer.body as { error: string }).error, /needs Media on/);
  assert.deepEqual(fs.readdirSync(path.join(root, section.folder, project)), ['meta.json']);
});

test('only a project’s maintainers save exports to it or remove them', async () => {
  const root = studio();
  const { body } = await call(root, SAM, 'create', { title: 'Saved', line: '', systemId: null });
  const { project, studioId } = body as { project: string; studioId: string };
  const request = { item: studioId, versions: ['v'.repeat(16)], type: 'png', scales: [1], themes: ['light'], base: 'http://localhost:5173/' };
  assert.equal((await call(root, ADA, 'save', request)).status, 403);

  // A saved file and its record, as `save` leaves them.
  const dir = path.join(root, section.folder, project, 'hosted-media/exports');
  fs.mkdirSync(dir, { recursive: true });
  for (const file of ['hero-v01-800x450.png', 'hero-v01-800x450@2x.png']) fs.writeFileSync(path.join(dir, file), 'png');
  const entry = (file: string, scale: 1 | 2) => ({
    file, version: 'v'.repeat(16), format: 'board-card', type: 'png', scale, theme: 'light', bytes: 3, drawing: '0'.repeat(64), saved: '2026-12-06T12:00:00.000Z', by: SAM.id,
  });
  fs.writeFileSync(
    path.join(root, section.folder, project, 'exports.json'),
    JSON.stringify({ formatVersion: 1, exports: [entry('hero-v01-800x450.png', 1), entry('hero-v01-800x450@2x.png', 2)] }),
  );
  // Any contributor downloads saved files, as one zip of them as saved; a name outside the folder, or a file this
  // computer doesn't have, is refused.
  const zipped = await call(root, ADA, 'download-saved', { item: studioId, files: ['hero-v01-800x450.png', 'hero-v01-800x450@2x.png'] });
  assert.equal(zipped.status, 200);
  assert.equal((zipped.body as { count: number }).count, 2);
  assert.equal(Buffer.from((zipped.body as { data: string }).data, 'base64').readUInt32LE(0), 0x04034b50);
  assert.equal((await call(root, ADA, 'download-saved', { item: studioId, files: ['../exports.json'] })).status, 400);
  assert.equal((await call(root, ADA, 'download-saved', { item: studioId, files: ['gone-v01-800x450.png'] })).status, 404);
  const remove = { item: studioId, files: ['hero-v01-800x450.png'] };
  assert.equal((await call(root, ADA, 'remove-saved', remove)).status, 403);
  assert.equal((await call(root, SAM, 'remove-saved', { ...remove, files: ['../meta.json'] })).status, 400);
  assert.equal((await call(root, SAM, 'remove-saved', remove)).status, 200);
  assert.deepEqual(fs.readdirSync(dir), ['hero-v01-800x450@2x.png']);
  assert.deepEqual(JSON.parse(read(root, `${project}/exports.json`)).exports.map((e: { file: string }) => e.file), ['hero-v01-800x450@2x.png']);
  // Removing the last one takes the empty folder with it, which the navigation would otherwise show.
  await call(root, SAM, 'remove-saved', { item: studioId, files: ['hero-v01-800x450@2x.png'] });
  assert.equal(fs.existsSync(dir), false);
});
