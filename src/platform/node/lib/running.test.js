import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { runningFile, runningStudios } from './running.js';

test('finds the studios that are running, and forgets one that stopped', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-running-'));
  assert.deepEqual(runningStudios(root), []);
  const [here, gone] = [process.pid, 2 ** 30].map(pid => runningFile(root, pid));
  fs.mkdirSync(path.dirname(here), { recursive: true });
  fs.writeFileSync(here, JSON.stringify({ port: 5199, https: false }));
  fs.writeFileSync(gone, JSON.stringify({ port: 5200, https: false }));
  assert.deepEqual(runningStudios(root), ['http://localhost:5199']);
  assert.equal(fs.existsSync(gone), false);
  fs.rmSync(root, { recursive: true });
});
