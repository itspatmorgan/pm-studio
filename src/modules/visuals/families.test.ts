// The kinds of visual, one file each in families/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadFamilies, parseFamilyFile } from './families.ts';

test('a family file is its fields, then its instructions', () => {
  const parsed = parseFamilyFile('---\nlabel: Card\nformats: [board-card, "scene"]\n---\n\n# Card\n\nInstructions.\n');
  assert.deepEqual(parsed, { fields: { label: 'Card', formats: ['board-card', 'scene'] }, text: '# Card\n\nInstructions.' });
  assert.equal(parseFamilyFile('# No fields'), null);
});

test('every kind Visuals ships reads, with its instructions', () => {
  const { families, problems } = loadFamilies();
  assert.deepEqual(problems, []);
  assert.deepEqual(
    families.map(f => [f.id, f.file]),
    [
      ['case-study-scene', 'src/modules/visuals/families/case-study-scene.md'],
      ['feature-art', 'src/modules/visuals/families/feature-art.md'],
      ['identity', 'src/modules/visuals/families/identity.md'],
      ['project-card', 'src/modules/visuals/families/project-card.md'],
    ],
  );
  for (const family of families) assert.match(family.text, /## Compose it[\s\S]*## Check it/, family.id);
});

test('an added kind reads, and a broken one says what to fix', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'families-'));
  const write = (name: string, text: string) => fs.writeFileSync(path.join(dir, name), text);
  write('README.md', 'A note, not a family.');
  write('launch.md', '---\nlabel: Launch\nshort: Launch\nformats: [share-card]\ndescription: For launches.\n---\n# Launch\n\nDo this.');
  write('broken.md', '---\nlabel: Broken\nshort: B\nformats: [poster]\ndescription: x\n---\n# Broken\n');
  write('empty.md', '---\nlabel: Empty\nshort: E\nformats: [share-card]\ndescription: x\n---\n');
  const { families, problems } = loadFamilies(dir);
  assert.deepEqual(families.map(f => f.id), ['launch']);
  assert.equal(problems.length, 2);
  assert.match(problems.join('\n'), /broken\.md needs formats/);
  assert.match(problems.join('\n'), /empty\.md needs its instructions/);
});
