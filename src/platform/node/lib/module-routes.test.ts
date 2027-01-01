import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { callRoute } from './module-routes.ts';
import { writeProfiles } from './fixtures/contributors.js';
import { defineRoutes, objectInput, RouteError } from '../../core/modules/routes.ts';

const ADMIN = { key: 'ada', id: 'a'.repeat(16), role: 'admin' as const };
const MEMBER = { key: 'mo', id: 'm'.repeat(16), role: 'contributor' as const };
const NOBODY = { key: null, id: null, role: null };

// A repository with a module's section (src/things), which owns one file at its top.
function repo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-routes-'));
  fs.mkdirSync(path.join(root, 'src', 'things', 'alpha'), { recursive: true });
  return { root, section: { folder: 'src/things', owns: ['list.json'] } };
}

const routes = defineRoutes({
  write: {
    allow: 'contributor',
    input: (body: unknown) => {
      const input = objectInput(body);
      if (typeof input.file !== 'string') throw new RouteError('Name a file.');
      return { file: input.file, text: String(input.text ?? '') };
    },
    run: ({ input, content }) => {
      content!.write(input.file, input.text);
      return { ok: true };
    },
  },
  feature: {
    allow: 'admin',
    input: (body: unknown) => body,
    run: ({ content }) => {
      content!.updateJson<{ items: string[] }>('list.json', list => ({ items: [...(list?.items ?? []), 'x'] }));
      return { ok: true };
    },
  },
  conflict: {
    allow: 'anyone',
    input: (body: unknown) => body,
    run: () => {
      throw new RouteError('This changed on disk.', 409, { code: 'changed' });
    },
  },
});

test('who may call a route is checked before its input and work', async () => {
  const { root, section } = repo();
  const call = (asker: typeof ADMIN | typeof MEMBER | typeof NOBODY, name: string, body: unknown) =>
    callRoute(routes, name, { root, section, asker, body });
  assert.equal((await call(NOBODY, 'write', { file: 'alpha/x.md' })).status, 403);
  assert.equal((await call(MEMBER, 'feature', {})).status, 403);
  assert.equal((await call(MEMBER, 'missing', {})).status, 404);
  const invalid = await call(MEMBER, 'write', {});
  assert.deepEqual(invalid, { status: 400, body: { error: 'Name a file.' } });
});

test('files the module owns at the top of its section are the Admins’', async () => {
  const { root, section } = repo();
  assert.equal((await callRoute(routes, 'feature', { root, section, asker: ADMIN, body: {} })).status, 200);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, 'src/things/list.json'), 'utf8')), { items: ['x'] });
  for (const file of ['other.json', 'alpha/list.json']) {
    const unowned = await callRoute(routes, 'write', { root, section, asker: ADMIN, body: { file } });
    assert.equal(unowned.status, 403, file);
  }
  const owned = await callRoute(routes, 'write', { root, section, asker: MEMBER, body: { file: 'list.json' } });
  assert.equal(owned.status, 403);
});

test('a path can’t leave the section', async () => {
  const { root, section } = repo();
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-outside-'));
  fs.symlinkSync(outside, path.join(root, 'src/things/alpha/link'));
  // As an Admin, and with the linked file owned, so the path alone is what refuses it.
  section.owns.push('alpha/link/x.md');
  for (const file of ['../escape.md', 'alpha/../../escape.md', '/etc/passwd', 'alpha/link/x.md', 'alpha\\x.md']) {
    const answer = await callRoute(routes, 'write', { root, section, asker: ADMIN, body: { file, text: 'x' } });
    assert.ok(answer.status >= 400, file);
  }
  assert.deepEqual(fs.readdirSync(outside), []);
});

test('a RouteError answers with its status and its fields beside the sentence', async () => {
  const { root, section } = repo();
  assert.deepEqual(await callRoute(routes, 'conflict', { root, section, asker: NOBODY, body: null }), {
    status: 409,
    body: { code: 'changed', error: 'This changed on disk.' },
  });
});

test('an error from another copy of RouteError (a route loaded through Vite) keeps its status and fields', async () => {
  const { root, section } = repo();
  const elsewhere = defineRoutes({
    stale: {
      allow: 'anyone',
      input: (body: unknown) => body,
      run: () => {
        throw Object.assign(new Error('Reload before saving.'), { status: 409, detail: { code: 'changed' } });
      },
    },
  });
  assert.deepEqual(await callRoute(elsewhere, 'stale', { root, section, asker: NOBODY, body: null }), {
    status: 409,
    body: { code: 'changed', error: 'Reload before saving.' },
  });
});

const inItem = defineRoutes({
  note: {
    allow: 'item-editor',
    item: (input: { item: string }) => input.item,
    input: (body: unknown) => objectInput(body) as { item: string; file: string },
    run: ({ input, item }) => {
      item!.files.write(input.file, 'noted');
      return { path: item!.path };
    },
  },
  read: {
    allow: 'contributor',
    item: (input: { item: string }) => input.item,
    input: (body: unknown) => objectInput(body) as { item: string },
    run: ({ item }) => {
      item!.files.write('sneaky.md', 'no');
      return {};
    },
  },
});

test('a route asks whether another module is on: the studio’s settings, or the modules a call names', async () => {
  const asks = defineRoutes({
    on: {
      allow: 'anyone',
      input: () => ({}),
      run: ({ isEnabled }) => ({ media: isEnabled('media'), charts: isEnabled('charts') }),
    },
  });
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-routes-'));
  const named = await callRoute(asks, 'on', { root, asker: NOBODY, body: null, enabled: ['charts'] });
  assert.deepEqual(named.body, { media: false, charts: true });
  const settings = await callRoute(asks, 'on', { root, asker: NOBODY, body: null });
  assert.equal(typeof (settings.body as { media: unknown }).media, 'boolean');
});

// A module with a folder artifact works in prototypes, which are their owner's and the Admins' to change.
const OWNER_ID = 'm'.repeat(16);
const PROTOTYPE_ID = 'p'.repeat(16);
function prototypes(t: TestContext) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-routes-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writeProfiles(root, { mo: { name: 'Mo', studioId: OWNER_ID } });
  const folder = path.join(root, 'src', 'prototypes', 'mo', 'launch');
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(
    path.join(folder, 'meta.json'),
    JSON.stringify({ studioId: PROTOTYPE_ID, ownerContributorId: OWNER_ID, title: 'Launch' }),
  );
  const call = (name: string, asker: typeof ADMIN | typeof MEMBER | typeof NOBODY, body: object, on = true) =>
    callRoute(inItem, name, { root, prototypes: on, asker, body: { item: PROTOTYPE_ID, ...body } });
  return { folder, call };
}

test('a route about a prototype writes its files for its owner and the Admins, and refuses everyone else', async t => {
  const { folder, call } = prototypes(t);
  const made = await call('note', MEMBER, { file: 'hero/note.md' });
  assert.deepEqual(made, { status: 200, body: { path: 'src/prototypes/mo/launch' } });
  assert.equal(fs.readFileSync(path.join(folder, 'hero/note.md'), 'utf8'), 'noted');
  assert.equal((await call('note', ADMIN, { file: 'note.md' })).status, 200);
  assert.equal((await call('note', MEMBER, { item: 'z'.repeat(16), file: 'note.md' })).status, 404);
  const other = { key: 'zed', id: 'z'.repeat(16), role: 'contributor' as const };
  assert.equal((await call('note', other, { file: 'theirs.md' })).status, 403);
  assert.equal((await call('note', NOBODY, { file: 'theirs.md' })).status, 403);
  // Without item-editor, the route runs, but the item's files still refuse a write.
  assert.equal((await call('read', other, {})).status, 403);
  assert.deepEqual(fs.readdirSync(folder).sort(), ['hero', 'meta.json', 'note.md']);
});

test('a route about a prototype stays in its folder and leaves its meta.json to the platform', async t => {
  const { folder, call } = prototypes(t);
  const before = fs.readFileSync(path.join(folder, 'meta.json'), 'utf8');
  for (const file of ['meta.json', 'Meta.JSON', '../other/meta.json', '/etc/x', 'a/../../b'])
    assert.notEqual((await call('note', MEMBER, { file })).status, 200, file);
  assert.equal(fs.readFileSync(path.join(folder, 'meta.json'), 'utf8'), before);
});

test('a module without a folder artifact has no routes about prototypes', async t => {
  const { call } = prototypes(t);
  assert.equal((await call('note', MEMBER, { file: 'note.md' }, false)).status, 500);
});

test('a prototype copied into someone else’s folder is nobody’s to change through a route', async t => {
  const { folder, call } = prototypes(t);
  const meta = path.join(folder, 'meta.json');
  fs.writeFileSync(
    meta,
    JSON.stringify({ studioId: PROTOTYPE_ID, ownerContributorId: 'z'.repeat(16), title: 'Launch' }),
  );
  assert.equal((await call('note', MEMBER, { file: 'note.md' })).status, 403);
  assert.equal((await call('note', ADMIN, { file: 'note.md' })).status, 403);
});

test('a route that allows something this platform doesn’t know is refused, not let through', async t => {
  const { call } = prototypes(t);
  const { note } = inItem;
  const stale = { note: { ...note, allow: 'item-maintainer' } } as unknown as typeof inItem;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-routes-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const answer = await callRoute(stale, 'note', {
    root,
    prototypes: true,
    asker: ADMIN,
    body: { item: PROTOTYPE_ID, file: 'a.md' },
  });
  assert.equal(answer.status, 500);
  assert.equal((await call('note', MEMBER, { file: 'a.md' })).status, 200);
});
