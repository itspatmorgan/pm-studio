// Who may change what (permissions.ts). Run with `pnpm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canOwn, pathResource, whyNot } from './permissions.ts';

test("you own your own prototypes and nobody else's", () => {
  assert.equal(canOwn('samples', 'samples'), true);
  assert.equal(canOwn('samples', 'abigail'), false);
  assert.equal(canOwn('samples', null), false);
});

test('shared files are nobody’s own, even under a contributor key spelled like theirs', () => {
  for (const key of ['system-content', 'systems']) {
    assert.equal(canOwn(key, 'samples'), false);
    assert.equal(canOwn(key, key), false);
    assert.equal(canOwn(key, null), false);
  }
});

test('the reason says what to do', () => {
  assert.match(whyNot(null), /not set up/);
  assert.match(whyNot('abigail'), /belongs to someone else/);
});

test('resource grants separate prototype ownership, assigned systems, and platform administration', async () => {
  const { canPerform } = await import('./permissions.ts');
  const config = {
    usage: 'team' as const,
    admins: ['admin'],
    systems: ['studio', 'product', 'marketing'],
    systemMaintainers: { product: ['sam'], marketing: [] },
  };
  const roster = ['admin', 'sam', 'alex'];
  const product = { kind: 'system' as const, id: 'product', role: 'prototype' as const, status: 'active' as const };
  for (const action of ['edit', 'rename'] as const) {
    assert.equal(canPerform(config, 'sam', roster, product, action), true);
    assert.equal(canPerform(config, 'alex', roster, product, action), false);
    assert.equal(canPerform(config, 'sam', roster, { ...product, id: 'marketing' }, action), false);
    assert.equal(canPerform(config, 'sam', roster, { ...product, status: 'archived' }, action), false);
    assert.equal(canPerform(config, 'admin', roster, { ...product, status: 'archived' }, action), false);
  }
  assert.equal(canPerform(config, 'sam', roster, product, 'manage'), false);
  assert.equal(canPerform(config, 'admin', roster, product, 'manage'), true);
  assert.equal(canPerform(config, 'sam', roster, { kind: 'prototype', owner: 'sam' }, 'manage'), true);
  assert.equal(canPerform(config, 'sam', roster, { kind: 'prototype', owner: 'alex' }, 'edit'), false);
  assert.equal(canPerform(config, 'admin', roster, { kind: 'prototype', owner: 'alex' }, 'edit'), true);
  assert.equal(canPerform(config, 'sam', roster, { ...product, id: 'studio', role: 'platform' }, 'edit'), false);
  assert.equal(canPerform(config, 'admin', roster, { ...product, id: 'studio', role: 'platform' }, 'edit'), true);
  assert.equal(canPerform(config, 'admin', roster, { ...product, id: 'studio', role: 'platform' }, 'manage'), false);
  assert.equal(canPerform(config, 'sam', roster, { kind: 'module' }, 'edit'), false);
  assert.equal(canPerform(config, 'admin', [], product, 'edit'), false);
  assert.equal(canPerform(config, null, roster, product, 'read'), true);
  assert.equal(canPerform({ ...config, usage: 'personal' }, 'sam', roster, { kind: 'platform' }, 'edit'), true);
});

test('a file belongs to the system whose folder holds it, in either system root', () => {
  const systems = {
    studio: { role: 'platform', status: 'active' },
    product: { role: 'prototype', status: 'active' },
  } as const;
  assert.deepEqual(pathResource('src/systems/product/components/button.tsx', systems), {
    kind: 'system',
    id: 'product',
    role: 'prototype',
    status: 'active',
  });
  assert.deepEqual(pathResource('src/platform/systems/studio/components/button/button.tsx', systems), {
    kind: 'system',
    id: 'studio',
    role: 'platform',
    status: 'active',
  });
  // Neither root's folder name is a system until it is installed; the rest of src/platform is the platform's.
  assert.deepEqual(pathResource('src/systems/unknown/system.ts', systems), { kind: 'platform' });
  assert.deepEqual(pathResource('src/platform/systems/unknown/system.ts', systems), { kind: 'platform' });
  assert.deepEqual(pathResource('src/platform/app/styles.css', systems), { kind: 'platform' });
  // Module code is a module's in either module root, even though the supplied root is under src/platform.
  assert.deepEqual(pathResource('src/platform/modules/systems/spec.ts', systems), { kind: 'module' });
  assert.deepEqual(pathResource('src/modules/research/app.tsx', systems), { kind: 'module' });
  assert.deepEqual(pathResource('/src/platform/modules/canvas/Canvas.tsx', systems), { kind: 'module' });
  assert.deepEqual(pathResource('src/platform/modulesque/x.ts', systems), { kind: 'platform' });
});
