// Which videos stay on the computer that made them: only an earlier version's, with its still beside it, that nothing else plays.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { draftsIn } from './drafts.ts';
import { drawingHash } from './drawing.ts';

function studio(versions: Record<string, string>, others: Record<string, string> = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'visuals-drafts-'));
  const dir = path.join(root, 'src/prototypes/sam/launch');
  const write = (file: string, text: string) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  for (const [name, declared] of Object.entries(versions))
    write(
      `videos/hero/${name}.tsx`,
      `import video from '../../hosted-media/videos/hero-${name}.mp4';\n${declared.includes('no still') ? '' : `import poster from '../../hosted-media/videos/hero-${name}.jpg';\n`}export const visual = defineVisual({ format: 'slide', ${declared} });\n`,
    );
  for (const [file, text] of Object.entries(others)) write(file, text);
  return draftsIn(root).map(file => path.basename(file, '.mp4'));
}

test('the newest version’s video is online, and earlier ones are drafts', () => {
  assert.deepEqual(studio({ v01: '', v02: '', v03: '' }), ['hero-v01', 'hero-v02']);
});

test('an older version chosen as the current one is online instead of the newest', () => {
  assert.deepEqual(studio({ v01: 'current: true', v02: '', v03: '' }), ['hero-v02', 'hero-v03']);
});

test('one in use somewhere stays', () => {
  assert.deepEqual(studio({ v01: '', v02: "live: 'example.com'", v03: '' }), ['hero-v01']);
});

test('one with nothing to show in its place, or that something else plays, stays', () => {
  assert.deepEqual(studio({ v01: "note: 'no still'", v02: '', v03: '' }), ['hero-v02']);
  assert.deepEqual(
    studio({ v01: '', v02: '', v03: '' }, { 'story.tsx': "import first from './hosted-media/videos/hero-v01.mp4';" }),
    ['hero-v02'],
  );
});

test('a name elsewhere counts only with its prototype', () => {
  const three = { v01: '', v02: '', v03: '' };
  const elsewhere = '../../../elsewhere.md';
  assert.deepEqual(studio(three, { [elsewhere]: 'such as `hosted-media/videos/hero-v01.mp4`' }), [
    'hero-v01',
    'hero-v02',
  ]);
  assert.deepEqual(studio(three, { [elsewhere]: '../launch/hosted-media/videos/hero-v01.mp4' }), ['hero-v02']);
});

test('making a version current, or noting why it was made, doesn’t count as redrawing it', () => {
  const version = (more: string) => `export const visual = defineVisual({ format: 'slide', still: 2${more} });\n`;
  assert.equal(drawingHash(version(", current: true, note: 'Bigger'")), drawingHash(version('')));
});
