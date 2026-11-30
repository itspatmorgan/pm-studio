// __LABEL__'s routes, run as the dev server runs them (#studio/server), in a made-up studio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { callRoute } from '#studio/server';
import routes from './server.ts';

const section = { folder: 'src/__ID__' };
const SAM = { key: 'sam', id: 's'.repeat(16), role: 'contributor' as const };

test('a contributor starts an item they maintain', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), '__ID__-routes-'));
  const made = await callRoute(routes, 'create', { root, section, asker: SAM, body: { title: 'First one' } });
  assert.equal(made.status, 200);
  const meta = JSON.parse(fs.readFileSync(path.join(root, 'src/__ID__/first-one/meta.json'), 'utf8'));
  assert.deepEqual([meta.maintainers, meta.ownerContributorId, meta.studioId], [['sam'], SAM.id, (made.body as { studioId: string }).studioId]);
  assert.equal(fs.readFileSync(path.join(root, 'src/__ID__/first-one/notes.md'), 'utf8'), '# First one\n');
});

test('nobody who isn’t set up can start one, and a title is required', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), '__ID__-routes-'));
  const nobody = { key: null, id: null, role: null };
  assert.equal((await callRoute(routes, 'create', { root, section, asker: nobody, body: { title: 'X' } })).status, 403);
  assert.equal((await callRoute(routes, 'create', { root, section, asker: SAM, body: {} })).status, 400);
});
