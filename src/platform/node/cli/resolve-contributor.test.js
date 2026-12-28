import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const module = JSON.stringify(new URL('./resolve-contributor.js', import.meta.url).href);
const contributors = JSON.stringify({
  sam: { name: 'Sam', email: 'sam@example.test' },
  alex: { name: 'Alex', email: 'alex@example.test' },
});

// Git says who commits, and the declaration says who the machine works for.
function resolve(email, declared) {
  const env = {
    ...process.env,
    GIT_CONFIG_COUNT: '2',
    GIT_CONFIG_KEY_0: 'user.name',
    GIT_CONFIG_VALUE_0: 'Agent',
    GIT_CONFIG_KEY_1: 'user.email',
    GIT_CONFIG_VALUE_1: email,
  };
  delete env.STUDIO_CONTRIBUTOR;
  if (declared !== undefined) env.STUDIO_CONTRIBUTOR = declared;
  const code = `import { resolveContributor } from ${module}; console.log(JSON.stringify(resolveContributor(${contributors})));`;
  const run = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8', env });
  assert.equal(run.status, 0, run.stderr);
  return { key: JSON.parse(run.stdout), said: run.stderr };
}

test('Git decides the contributor when nothing is declared', () => {
  assert.equal(resolve('sam@example.test').key, 'sam');
  assert.equal(resolve('agent@example.test').key, null);
  assert.equal(resolve('sam@example.test', ' ').key, 'sam', 'an empty declaration is none');
});

test('a machine declared to work for a contributor resolves to them, whoever commits', () => {
  assert.equal(resolve('agent@example.test', 'sam').key, 'sam');
  assert.equal(resolve('alex@example.test', 'sam').key, 'sam');
});

test('a declaration that names no contributor resolves to no one, and never falls back to Git', () => {
  for (const wrong of ['smm', 'Sam', 'constructor', 'sam@example.test']) {
    const { key, said } = resolve('sam@example.test', wrong);
    assert.equal(key, null, wrong);
    assert.match(said, /STUDIO_CONTRIBUTOR/);
  }
});

test('the CI scope check never reads the declaration', () => {
  const check = fs.readFileSync(new URL('../check/check-scope.js', import.meta.url), 'utf8');
  assert.match(check, /mode === '--ci' \? keyForGithub\(actor, baseProfiles\) : resolveContributor\(\)/);
});
