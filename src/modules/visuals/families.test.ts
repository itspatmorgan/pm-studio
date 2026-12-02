// The kinds of visual: the module's skills that carry a kind's metadata.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadFamilies, parseSkill } from './families.ts';

test('a kind is a skill with a label, a short word and formats in its metadata', () => {
  const parsed = parseSkill('---\nname: card\ndescription: A card.\nmetadata:\n  label: Card\n  formats: "board-card, scene"\n---\n\n# Card\n\nDo this.\n');
  assert.deepEqual(parsed, {
    fields: { name: 'card', description: 'A card.' },
    metadata: { label: 'Card', formats: 'board-card, scene' },
    text: '# Card\n\nDo this.',
  });
  assert.equal(parseSkill('# No frontmatter'), null);
});

test('every kind Visuals ships reads, with its instructions', () => {
  const { families, problems } = loadFamilies();
  assert.deepEqual(problems, []);
  assert.deepEqual(
    families.map(f => [f.id, f.file]),
    [
      ['case-study-scene', 'src/modules/visuals/skills/case-study-scene/SKILL.md'],
      ['feature-art', 'src/modules/visuals/skills/feature-art/SKILL.md'],
      ['identity', 'src/modules/visuals/skills/identity/SKILL.md'],
      ['project-card', 'src/modules/visuals/skills/project-card/SKILL.md'],
    ],
  );
  for (const family of families) assert.match(family.text, /## Compose it[\s\S]*## Check it/, family.id);
});

test('an added kind reads, a skill that isn’t a kind is left alone, and a broken kind says what to fix', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'families-'));
  const write = (name: string, text: string) => {
    fs.mkdirSync(path.join(dir, name));
    fs.writeFileSync(path.join(dir, name, 'SKILL.md'), text);
  };
  const meta = (formats: string) => `metadata:\n  label: K\n  short: K\n  formats: ${formats}\n`;
  write('use-it', '---\nname: use-it\ndescription: Not a kind.\n---\n# Use it\n');
  write('launch', `---\nname: launch\ndescription: For launches.\n${meta('share-card')}---\n# Launch\n\nDo this.`);
  write('broken', `---\nname: broken\ndescription: x\n${meta('poster')}---\n# Broken\n`);
  write('empty', `---\nname: empty\ndescription: x\n${meta('share-card')}---\n`);
  const { families, problems } = loadFamilies(dir);
  assert.deepEqual(families.map(f => f.id), ['launch']);
  assert.equal(problems.length, 2);
  assert.match(problems.join('\n'), /broken\/SKILL\.md needs formats/);
  assert.match(problems.join('\n'), /empty\/SKILL\.md needs its instructions/);
});
