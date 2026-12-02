// The kinds of visual: the module's, as a studio's own files edit, turn off and add to them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadFamilies, parseFamilyFile } from './families.ts';

test('a family file is its fields, then its recipe', () => {
  const parsed = parseFamilyFile('---\nlabel: Card\nformats: [board-card, "scene"]\noff: false\n---\n\n# Card\n\nRecipe.\n');
  assert.deepEqual(parsed, { fields: { label: 'Card', formats: ['board-card', 'scene'], off: false }, recipe: '# Card\n\nRecipe.' });
  assert.equal(parseFamilyFile('# No fields'), null);
});

test('every built-in kind reads, with its recipe', () => {
  const { families, problems } = loadFamilies(fs.mkdtempSync(path.join(os.tmpdir(), 'families-')));
  assert.deepEqual(problems, []);
  assert.deepEqual(
    families.map(f => [f.id, f.source]),
    [
      ['case-study-scene', 'built-in'],
      ['feature-art', 'built-in'],
      ['identity', 'built-in'],
      ['project-card', 'built-in'],
    ],
  );
  for (const family of families) assert.match(family.text, /## Compose it[\s\S]*## Check it/, family.id);
});

test('a studio edits, turns off and adds kinds, and hears what it got wrong', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'families-'));
  const dir = path.join(root, 'src', 'visuals', 'families');
  fs.mkdirSync(dir, { recursive: true });
  const write = (name: string, text: string) => fs.writeFileSync(path.join(dir, name), text);
  write('README.md', 'A note, not a family.');
  write('identity.md', '---\noff: true\n---\n');
  write('project-card.md', '---\nshort: Tile\n---\n\n# Ours\n\nOur recipe.');
  write('launch.md', '---\nlabel: Launch\nshort: Launch\nformats: [share-card]\ndescription: For launches.\n---\n# Launch\n');
  write('broken.md', '---\nlabel: Broken\nshort: B\nformats: [poster]\ndescription: x\n---\n');
  write('nothing.md', '---\noff: true\n---\n');
  const { families, problems } = loadFamilies(root);
  const byId = Object.fromEntries(families.map(f => [f.id, f]));
  assert.equal(byId.identity, undefined);
  assert.equal(byId['project-card']!.short, 'Tile');
  assert.equal(byId['project-card']!.label, 'Project card');
  assert.equal(byId['project-card']!.source, 'edited');
  assert.equal(byId['project-card']!.recipe, 'src/visuals/families/project-card.md');
  assert.equal(byId['project-card']!.builtIn, 'src/modules/visuals/families/project-card.md');
  assert.equal(byId.launch!.source, 'added');
  assert.equal(problems.length, 2);
  assert.match(problems.join('\n'), /broken\.md needs formats/);
  assert.match(problems.join('\n'), /nothing\.md turns off a family that isn’t built in/);
});
