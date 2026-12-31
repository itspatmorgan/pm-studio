// What `pnpm check` says about hosted files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import check from './check.ts';

test('code in a hosted folder fails the check, and the media beside it does not', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'media-check-'));
  const folder = 'src/prototypes/ana/demo/hosted-media';
  fs.mkdirSync(path.join(root, folder), { recursive: true });
  const entry = { sha256: 'a'.repeat(64), size: 1 };
  const names = ['rain.py', 'render.mjs.txt', 'rain.jpg', 'notes.txt', 'bell.mp3'];
  fs.writeFileSync(
    path.join(root, folder, 'media.json'),
    JSON.stringify({ files: Object.fromEntries(names.map(name => [name, entry])) }),
  );
  const problems = (await check({ root } as Parameters<typeof check>[0])).filter(problem =>
    problem.includes('is code'),
  );
  assert.deepEqual(
    problems.map(problem => problem.split(' ')[0]),
    [`${folder}/rain.py`, `${folder}/render.mjs.txt`],
  );
});
