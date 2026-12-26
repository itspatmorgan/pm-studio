// What a new version of the studio shows before its pictures are taken, and what's left when taking them is stopped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import type { CoverRequest } from '../../core/cover.ts';
import { COVERS_DIR, keepAsTaken, lastCovers } from './cover-pictures.ts';

// Keys no real cover has: each is a hash, and these are one character over and over.
const [OLD, GONE, NEW] = ['a', 'b', 'c'].map(c => c.repeat(64)) as [string, string, string];
const quiet = { log() {}, warn() {} };
const request = (artifactId: string, key = NEW): CoverRequest => ({
  key,
  label: artifactId,
  target: { contributor: 'someone', prototype: 'demo', prototypeId: 'p', artifact: 'main.tsx', artifactId },
  href: '/',
  width: 1440,
  height: 900,
});

test('a card whose picture is still to be taken keeps the last one the published studio showed', async t => {
  // Like a host that answers for a file it doesn't have with the app's own page.
  const server = http.createServer((req, res) => {
    if (req.url === '/prototypes/manifest.json')
      return res.end(JSON.stringify({ covers: { shown: OLD, lost: GONE, odd: '../../secret' } }));
    if (req.url!.startsWith(`/covers/${OLD}-`)) return res.setHeader('content-type', 'image/webp').end('picture');
    res.setHeader('content-type', 'text/html').end('<html>');
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
    for (const theme of ['light', 'dark']) fs.rmSync(path.join(COVERS_DIR, `${OLD}-${theme}.webp`), { force: true });
  });
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const last = await lastCovers(
    ['shown', 'lost', 'odd', 'new'].map(id => request(id)),
    url,
    quiet,
  );
  assert.deepEqual(last, { shown: OLD }, 'only a card with both of its pictures there');
  assert.equal(fs.readFileSync(path.join(COVERS_DIR, `${OLD}-dark.webp`), 'utf8'), 'picture');
  assert.equal(fs.existsSync(path.join(COVERS_DIR, `${GONE}-light.webp`)), false);
});

test('a published studio that does not answer leaves cards to draw their pages', async () => {
  const said: string[] = [];
  assert.deepEqual(
    await lastCovers([request('shown')], 'http://127.0.0.1:1', { log() {}, warn: m => void said.push(m) }),
    {},
  );
  assert.equal(said.length, 1);
});

test('pictures are kept as they are taken, and trying stops once they are refused', async () => {
  const kept: string[][] = [];
  const keeping = keepAsTaken(quiet, async names => kept.push(names) > 0);
  for (let n = 0; n < 60; n++) keeping.add(`${n}`);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(kept.flat().length, 48, 'before taking them ends');
  assert.equal(await keeping.done(), true);
  assert.equal(kept.flat().length, 60);

  let tries = 0;
  const refused = keepAsTaken(quiet, async () => (tries++, false));
  for (let n = 0; n < 60; n++) refused.add(`${n}`);
  assert.equal(await refused.done(), false);
  assert.equal(tries, 1);
});
