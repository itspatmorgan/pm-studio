// CI's scope check (check-scope.js) holds a module section's authority as its declaration states it: an item's
// maintainers change the item, and only Admins change the files the section owns at its top (section.owns), so an
// item maintainer can't change what the whole studio shows. Run against a made-up "notes" section in a throwaway repo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const pat = '0123456789abcdef';
const sam = '123456789abcdefg';
const system = '23456789abcdefgh';

test('CI lets an item’s maintainers change it, and only Admins change the files its section owns', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-section-authority-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  const write = (relative, content) => {
    const file = path.join(root, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  const commit = message => {
    git(['add', '.']);
    git(['-c', 'core.hooksPath=/dev/null', 'commit', '-qm', message]);
    return git(['rev-parse', 'HEAD']);
  };
  git(['init', '-q']);
  git(['config', 'user.name', 'Fixture']);
  git(['config', 'user.email', 'fixture@example.test']);
  write('contributors/pat.json', JSON.stringify({ studioId: pat, name: 'Pat', github: 'pat-fixture', email: '' }));
  write('contributors/sam.json', JSON.stringify({ studioId: sam, name: 'Sam', github: 'sam-fixture', email: '' }));
  write('src/systems/product/system.ts', `export default { studioId:'${system}', role:'prototype', status:'active' };`);
  write(
    'studio.config.json',
    JSON.stringify({
      usage: 'team',
      systems: ['product'],
      defaultSystem: system,
      admins: [pat],
      systemMaintainers: { [system]: [] },
    }),
  );
  write(
    'src/modules/notes/module.ts',
    `export default {
  id: 'notes', label: 'Notes', version: '0.1.0', requires: '0.1.0', optional: true, lib: false,
  section: {
    key: 'notes', folder: 'src/notes',
    items: {
      noun: { one: 'note', many: 'notes' }, authority: 'maintainers', grouping: 'none', standalone: false, system: 'none',
      actions: ['copyLink'], files: { offer: 'all', last: [], heading: 'Pages', data: [] },
    },
    owns: ['pinned.json'],
  },
};
`,
  );
  write('src/notes/standup/meta.json', JSON.stringify({ title: 'Standup', maintainers: ['sam'] }));
  write('src/notes/retro/meta.json', JSON.stringify({ title: 'Retro', maintainers: ['pat'] }));
  write('src/notes/pinned.json', JSON.stringify({ pinned: [] }));
  const base = commit('A notes section');

  const scope = (after, actor) =>
    spawnSync(
      process.execPath,
      [fileURLToPath(new URL('../check/check-scope.js', import.meta.url)), '--ci', base, after],
      {
        cwd: root,
        encoding: 'utf8',
        env: { ...process.env, STUDIO_SCOPE_ACTOR: actor, STUDIO_PLATFORM_ROLE: 'write' },
      },
    );
  const change = (file, actor) => {
    git(['checkout', '-q', base]);
    write(file, `${Date.now()}\n`);
    return scope(commit(`Change ${file}`), actor);
  };

  const maintained = change('src/notes/standup/agenda.md', 'sam-fixture');
  assert.equal(maintained.status, 0, maintained.stdout + maintained.stderr);
  const another = change('src/notes/retro/agenda.md', 'sam-fixture');
  assert.equal(another.status, 1, 'a maintainer of one item cannot change another');
  const owned = change('src/notes/pinned.json', 'sam-fixture');
  assert.equal(owned.status, 1, 'an item maintainer cannot change a file the section owns');
  assert.match(owned.stdout, /studio file \(Admins\): src\/notes\/pinned\.json/);
  const admin = change('src/notes/pinned.json', 'pat-fixture');
  assert.equal(admin.status, 0, admin.stdout + admin.stderr);
});
