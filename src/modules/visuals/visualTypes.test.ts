// The visual types: the module's skills that carry a visual type's metadata.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadVisualTypes, parseSkill } from './visualTypes.ts';

test('a visual type is a skill with a label, a short word and formats in its metadata', () => {
  const parsed = parseSkill('---\nname: card\ndescription: A card.\nmetadata:\n  label: Card\n  formats: "board-card, scene"\n---\n\n# Card\n\nDo this.\n');
  assert.deepEqual(parsed, {
    fields: { name: 'card', description: 'A card.' },
    metadata: { label: 'Card', formats: 'board-card, scene' },
    text: '# Card\n\nDo this.',
  });
  assert.equal(parseSkill('# No frontmatter'), null);
});

test('every visual type Visuals ships reads, with its instructions', () => {
  const { types, problems } = loadVisualTypes();
  assert.deepEqual(problems, []);
  assert.deepEqual(
    types.map(f => [f.id, f.file]),
    [
      ['article-cover', 'src/modules/visuals/skills/article-cover/SKILL.md'],
      ['demo-clip', 'src/modules/visuals/skills/demo-clip/SKILL.md'],
      ['illustration', 'src/modules/visuals/skills/illustration/SKILL.md'],
      ['interactive-graphic', 'src/modules/visuals/skills/interactive-graphic/SKILL.md'],
      ['link-preview', 'src/modules/visuals/skills/link-preview/SKILL.md'],
      ['product-scene', 'src/modules/visuals/skills/product-scene/SKILL.md'],
      ['project-card', 'src/modules/visuals/skills/project-card/SKILL.md'],
      ['reel', 'src/modules/visuals/skills/reel/SKILL.md'],
    ],
  );
  for (const visualType of types) assert.match(fs.readFileSync(visualType.file, 'utf8'), /## Compose it[\s\S]*## Check it/, visualType.id);
});

test('an added visual type reads, a skill that isn’t one is left alone, and a broken one says what to fix', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'visualTypes-'));
  const write = (name: string, text: string) => {
    fs.mkdirSync(path.join(dir, name));
    fs.writeFileSync(path.join(dir, name, 'SKILL.md'), text);
  };
  const meta = (formats: string, more = '  gives: One.\n  ships: Exported.\n') => `metadata:\n  label: K\n  short: K\n  group: Website\n  formats: ${formats}\n${more}`;
  write('use-it', '---\nname: use-it\ndescription: Not a visual type.\n---\n# Use it\n');
  write('launch', `---\nname: launch\ndescription: For launches.\n${meta('share-card')}---\n# Launch\n\nDo this.`);
  write('broken', `---\nname: broken\ndescription: x\n${meta('poster')}---\n# Broken\n`);
  write('empty', `---\nname: empty\ndescription: x\n${meta('share-card')}---\n`);
  write('vague', `---\nname: vague\ndescription: x\n${meta('share-card', '')}---\n# Vague\n\nDo this.`);
  const { types, problems } = loadVisualTypes(dir);
  assert.deepEqual(types.map(f => f.id), ['launch']);
  assert.equal(problems.length, 3);
  assert.match(problems.join('\n'), /broken\/SKILL\.md needs formats/);
  assert.match(problems.join('\n'), /empty\/SKILL\.md needs its instructions/);
  assert.match(problems.join('\n'), /vague\/SKILL\.md needs `gives`/);
});
