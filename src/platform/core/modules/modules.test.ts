// The checks on a module's declaration (index.ts). Run with `pnpm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compatible, listProblems, moduleProblems, moduleRootProblems, sectionKeys, type ModuleSpec } from './index.ts';

const examples: ModuleSpec = {
  optional: false,
  lib: false,
  id: 'examples',
  label: 'Examples',
  version: '0.1.0',
  requires: '0.2.0',
  section: { key: 'examples', folder: 'src/examples' },
};

test('a well formed module has no problems', () => {
  assert.deepEqual(moduleProblems(examples, 'examples'), []);
  assert.deepEqual(
    moduleProblems({ optional: false, lib: false, id: 'x', label: 'X', version: '1.2.3', requires: '0.2.0' }, 'x'),
    [],
  );
});

test('the id has to be the folder name', () => {
  assert.match(moduleProblems({ ...examples, id: 'other' }, 'examples')[0], /must match the folder name, "examples"/);
});

test('a missing label or a malformed version is named', () => {
  assert.match(moduleProblems({ ...examples, label: ' ' }, 'examples')[0], /add a label/);
  assert.match(
    moduleProblems({ ...examples, version: '1', requires: '0.2.0' }, 'examples')[0],
    /version should look like 0\.1\.0/,
  );
});

test('a section folder can not climb out of the repo', () => {
  assert.match(
    moduleProblems({ ...examples, section: { key: 'examples', folder: '../examples' } }, 'examples')[0],
    /inside the repo/,
  );
  assert.match(
    moduleProblems({ ...examples, section: { key: 'examples', folder: '/etc' } }, 'examples')[0],
    /inside the repo/,
  );
  assert.match(
    moduleProblems({ ...examples, section: { key: 'Examples!', folder: 'src/examples' } }, 'examples')[0],
    /section\.key/,
  );
});

test('anything that is not an object is not a module', () => {
  assert.match(moduleProblems(undefined, 'examples')[0], /must export a module/);
  assert.match(moduleProblems('examples', 'examples')[0], /must export a module/);
});

test('two modules can not share a section key or folder', () => {
  const other: ModuleSpec = {
    optional: false,
    lib: false,
    id: 'other',
    label: 'Other',
    version: '0.1.0',
    requires: '0.2.0',
    section: { key: 'examples', folder: 'src/examples' },
  };
  const problems = listProblems([examples, other]);
  assert.equal(problems.length, 2);
  assert.match(problems[0], /both use the section key "examples"/);
  assert.match(problems[1], /both keep their files in src\/examples/);
});

test('section keys skip modules with no section', () => {
  assert.deepEqual(
    sectionKeys([examples, { optional: false, lib: false, id: 'x', label: 'X', version: '0.1.0', requires: '0.2.0' }]),
    ['examples'],
  );
});

test('modules cannot replace the core settings page', () => {
  assert.match(listProblems([{ ...examples, section: { key: 'settings' } }]).join(' '), /reserved core page key/);
});

test('a policy is "open", for a section without items', () => {
  assert.deepEqual(
    moduleProblems({ ...examples, section: { key: 'examples', folder: 'src/examples', policy: 'open' } }, 'examples'),
    [],
  );
  assert.match(
    moduleProblems(
      { ...examples, section: { key: 'examples', folder: 'src/examples', policy: 'maintainers' as 'open' } },
      'examples',
    )[0],
    /section\.policy/,
  );
  assert.match(
    moduleProblems(
      { ...examples, section: { key: 'examples', folder: 'src/examples', items: items(), policy: 'open' } },
      'examples',
    )[0],
    /items\.authority/,
  );
});

test('an item type writes out every field, in a folder under src named for its key', () => {
  const section = (over: object) => ({ ...examples, section: { key: 'examples', folder: 'src/examples', ...over } });
  assert.deepEqual(moduleProblems(section({ items: items() }), 'examples'), []);
  assert.deepEqual(
    moduleProblems(section({ items: items({ authority: 'owner', grouping: 'by-person' }) }), 'examples'),
    [],
  );
  assert.match(moduleProblems(section({ items: 'prototypes' }), 'examples')[0], /section\.items declares/);
  assert.match(moduleProblems(section({ items: items({ authority: 'owner' }) }), 'examples').join(' '), /by-person/);
  assert.match(
    moduleProblems(section({ items: items({ actions: ['reveal', 'publish'] as never }) }), 'examples').join(' '),
    /actions lists/,
  );
  assert.match(
    moduleProblems(section({ items: items({ system: 'some' as 'none' }) }), 'examples').join(' '),
    /system is/,
  );
  assert.match(
    moduleProblems(
      section({ items: items({ files: { offer: 'all', last: [], heading: 'Files', data: ['meta.json'] } }) }),
      'examples',
    ).join(' '),
    /data files its build reads/,
  );
  const { files: _files, ...missing } = items();
  assert.match(moduleProblems(section({ items: missing }), 'examples').join(' '), /files says/);
  assert.match(moduleProblems(section({ byPerson: true }), 'examples').join(' '), /byPerson is now declared/);
  assert.match(
    moduleProblems(
      { ...examples, section: { key: 'examples', folder: 'src/platform/examples', items: items() } },
      'examples',
    )[0],
    /under its own key/,
  );
});

test('a module says the oldest platform it works with', () => {
  assert.deepEqual(moduleProblems({ ...examples, requires: '0.1.0' }, 'examples'), []);
  assert.match(
    moduleProblems({ ...examples, requires: '^0.1' }, 'examples')[0],
    /requires should look like \d+\.\d+\.\d+/,
  );
  const { requires: _, ...without } = examples;
  assert.match(moduleProblems(without, 'examples')[0], /add requires/);
});

test('a module needing a newer platform than this one is not compatible', () => {
  assert.equal(compatible({}, '0.1.0'), true);
  assert.equal(compatible({ requires: '0.1.0' }, '0.1.0'), true);
  assert.equal(compatible({ requires: '0.1.0' }, '0.2.3'), true);
  assert.equal(compatible({ requires: '0.2.0' }, '0.1.9'), false);
  assert.equal(compatible({ requires: '1.0.0' }, '0.9.9'), false);
  assert.equal(compatible({ requires: '0.10.0' }, '0.9.0'), false);
});

test('module capability decisions require explicit booleans', () => {
  for (const field of ['optional', 'lib']) {
    const declaration = { ...examples };
    delete (declaration as Record<string, unknown>)[field];
    assert.ok(moduleProblems(declaration, 'examples').some(problem => problem.includes(field)));
  }
});

test('problems name the folder the declaration is in, the team root unless said otherwise', () => {
  assert.match(moduleProblems({ ...examples, id: 'other' }, 'examples')[0], /^src\/modules\/examples\/module\.ts:/);
  assert.match(
    moduleProblems({ ...examples, id: 'other' }, 'examples', 'src/platform/modules/examples/')[0],
    /^src\/platform\/modules\/examples\/module\.ts:/,
  );
});

test('a module id can exist in only one root', () => {
  assert.deepEqual(
    moduleRootProblems([
      { id: 'canvas', dir: 'src/platform/modules/canvas/' },
      { id: 'research', dir: 'src/modules/research/' },
    ]),
    [],
  );
  const problems = moduleRootProblems([
    { id: 'canvas', dir: 'src/platform/modules/canvas/' },
    { id: 'research', dir: 'src/modules/research/' },
    { id: 'canvas', dir: 'src/modules/canvas/' },
  ]);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^canvas: found in src\/platform\/modules\/canvas\/ and src\/modules\/canvas\//);
  assert.match(problems[0], /only one of src\/platform\/modules and src\/modules/);
  assert.match(problems[0], /can't reuse a supplied module's id/);
});

test('host declarations require ownership, explicit scopes, and one claim per surface', () => {
  const host = { id: 'examples/storyboard', scopes: ['prototype'], references: 'same-prototype' } as const;
  assert.deepEqual(moduleProblems({ ...examples, hosts: [host] }, 'examples'), []);
  for (const bad of [
    { ...host, id: 'document' },
    { ...host, id: 'other/storyboard' },
    { ...host, scopes: [] },
    { ...host, references: 'anywhere' },
  ])
    assert.ok(moduleProblems({ ...examples, hosts: [bad] }, 'examples').some(p => p.includes('hosts')));
  assert.ok(listProblems([{ ...examples, hosts: [host, host] }]).some(p => p.includes('declared more than once')));
});

import { optimizedDependencies } from './index.ts';
import type { ItemType } from './index.ts';

// An item type with every field written out, as module.ts declares one.
const items = (over: Partial<ItemType> = {}): ItemType => ({
  noun: { one: 'example', many: 'examples' },
  authority: 'maintainers',
  grouping: 'none',
  standalone: false,
  system: 'assigned',
  actions: ['reveal', 'copyLink', 'rename', 'archive', 'delete'],
  files: { offer: 'all', last: [], heading: 'Artifacts', data: [] },
  ...over,
});
test('module dependency optimization uses enabled compatible declarations and validates roots', () => {
  const spec = {
    id: 'probe',
    label: 'Probe',
    version: '0.1.0',
    requires: '0.1.0',
    optional: true,
    lib: false,
    dependencies: { cn: '^0.4.0' },
    optimizeDependencies: ['cn'],
  };
  assert.deepEqual(moduleProblems(spec, 'probe'), []);
  assert.deepEqual(optimizedDependencies([spec]), ['cn']);
  assert.deepEqual(optimizedDependencies([]), []);
  assert.deepEqual(optimizedDependencies([{ ...spec, requires: '99.0.0' }]), []);
  for (const include of [['cn', 'cn'], ['undeclared'], ['cn/unsafe'], ['../escape']])
    assert.match(moduleProblems({ ...spec, optimizeDependencies: include }, 'probe').join(' '), /unique package roots/);
});

test('the section grouped by person is the one core/roots.ts names', () => {
  const prototypes = (key: string, folder: string) => ({
    ...examples,
    id: key,
    section: { key, folder, items: items({ authority: 'owner', grouping: 'by-person' }) },
  });
  assert.deepEqual(listProblems([prototypes('prototypes', 'src/prototypes')]), []);
  assert.match(listProblems([prototypes('people', 'src/people')]).join(' '), /grouped by person has key "prototypes"/);
  assert.match(
    listProblems([prototypes('prototypes', 'src/prototypes'), prototypes('people', 'src/people')]).join(' '),
    /Only one section is grouped by person/,
  );
});
