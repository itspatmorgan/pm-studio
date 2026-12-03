// A third, made-up item type ("notes"), beside the real Prototypes declaration, run through what an item type drives:
// its declaration, who may change its items, its addresses and folders, and what its routes may write. Nothing here
// names Prototypes, so an item type that isn't Prototypes or Visuals gets the same treatment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import prototypes from '../../modules/prototypes/module.ts';
import { itemFolders, listProblems, moduleProblems, type ModuleSpec } from './index.ts';
import { defineRoutes, objectInput } from './routes.ts';
import { canChange, policyFor } from '../permissions.ts';
import { addressOf, isModuleSection, rootOf, setSections } from '../roots.ts';
import { callRoute } from '../../node/lib/module-routes.ts';

const notes: ModuleSpec = {
  id: 'notes',
  label: 'Notes',
  version: '0.1.0',
  requires: '0.1.0',
  optional: true,
  lib: false,
  section: {
    key: 'notes',
    folder: 'src/notes',
    items: {
      noun: { one: 'note', many: 'notes' },
      authority: 'maintainers',
      grouping: 'none',
      standalone: true,
      system: 'none',
      actions: ['copyLink', 'rename', 'delete'],
      files: { offer: ['document', 'folder'], last: ['archive'], heading: 'Pages', data: ['agenda.json'] },
    },
    owns: ['pinned.json'],
  },
};
const modules = [prototypes, notes];

test('a third item type is declared like the others, beside Prototypes', () => {
  assert.deepEqual(moduleProblems(notes, 'notes'), []);
  assert.deepEqual(moduleProblems(prototypes, 'prototypes', 'src/platform/modules/prototypes/'), []);
  assert.deepEqual(listProblems(modules), []);
  assert.deepEqual(itemFolders(modules).sort(), ['src/notes', 'src/prototypes']);
});

test('its items are changed by their maintainers, as Prototypes’ are by their owners', () => {
  assert.equal(policyFor('notes', modules), 'maintainers');
  assert.equal(policyFor('pat', modules), 'owner');
  assert.equal(canChange('maintainers', { me: 'sam', key: 'notes', maintainers: ['sam'] }), true);
  assert.equal(canChange('maintainers', { me: 'pat', key: 'notes', maintainers: ['sam'] }), false);
});

test('its items have their own addresses and folders', () => {
  setSections(['notes']);
  try {
    assert.equal(isModuleSection('notes'), true);
    assert.equal(addressOf('notes', 'standup'), '/notes/standup');
    assert.equal(rootOf('notes', 'standup'), 'notes/standup');
  } finally {
    setSections([]);
  }
});

test('its routes write with its authority: maintainers change items, Admins change the files it owns', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-notes-'));
  const item = path.join(root, 'src/notes/standup');
  fs.mkdirSync(item, { recursive: true });
  fs.writeFileSync(path.join(item, 'meta.json'), JSON.stringify({ studioId: 'n'.repeat(16), maintainers: ['sam'] }));
  const routes = defineRoutes({
    write: {
      allow: 'contributor',
      input: (body: unknown) => objectInput(body) as { file: string },
      run: ({ input, content }) => {
        content!.write(input.file, 'x');
        return { ok: true };
      },
    },
  });
  const section = { folder: notes.section!.folder!, owns: notes.section!.owns };
  const write = (key: string, role: 'admin' | 'contributor', file: string) =>
    callRoute(routes, 'write', { root, section, asker: { key, id: null, role }, body: { file } });
  assert.equal((await write('sam', 'contributor', 'standup/agenda.md')).status, 200);
  assert.equal((await write('pat', 'admin', 'standup/agenda.md')).status, 403);
  assert.equal((await write('sam', 'contributor', 'pinned.json')).status, 403);
  assert.equal((await write('pat', 'admin', 'pinned.json')).status, 200);
});
