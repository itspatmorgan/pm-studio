// Cover keys: a picture is shown only while what it's drawn from is unchanged, so its key must change with the item's
// files and stay put otherwise, and only a view's cover is taken (a screen shows the studio itself).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { coverKey, prototypeCoverRequest } from './covers.ts';
import { readyCovers } from './cover-pictures.ts';

const entry = (fileType = 'view') => ({
  id: 'demo',
  contributorKey: 'someone',
  studioId: 'aaaaaaaaaaaaaaaa',
  cover: 'bbbbbbbbbbbbbbbb',
  system: 'no-such-system',
  screens: [{ width: 1280 }],
  artifacts: [{ path: 'main.tsx', studioId: 'bbbbbbbbbbbbbbbb', fileType }],
});

test('a cover key follows the files a cover is drawn from, and nothing else', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-covers-'));
  try {
    fs.writeFileSync(path.join(dir, 'main.tsx'), 'export default () => null;');
    const first = coverKey(['a'], [dir]);
    assert.match(first, /^[0-9a-f]{64}$/);
    assert.equal(coverKey(['a'], [dir]), first);
    assert.notEqual(coverKey(['b'], [dir]), first);
    fs.writeFileSync(path.join(dir, 'main.tsx'), 'export default () => <p />;');
    const edited = coverKey(['a'], [dir]);
    assert.notEqual(edited, first);
    // Hosted files stand by their manifest, so fetching one doesn't change a key.
    fs.mkdirSync(path.join(dir, 'hosted-media'));
    fs.writeFileSync(path.join(dir, 'hosted-media', 'clip.mp4'), 'bytes');
    assert.equal(coverKey(['a'], [dir]), edited);
    fs.writeFileSync(path.join(dir, 'hosted-media', 'media.json'), '{"files":{}}');
    assert.notEqual(coverKey(['a'], [dir]), edited);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a prototype's card wants a picture of a view cover, at its first screen, in the card's shape", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-covers-'));
  try {
    const request = prototypeCoverRequest(entry(), dir);
    assert.ok(request);
    assert.equal(request.width, 1280);
    assert.equal(request.height, 800);
    assert.equal(request.href, '/prototypes/aaaaaaaaaaaaaaaa/artifacts/bbbbbbbbbbbbbbbb');
    assert.equal(prototypeCoverRequest(entry('screens'), dir), undefined);
    assert.equal(prototypeCoverRequest({ ...entry(), cover: undefined }, dir), undefined);
    // No picture taken yet: the card draws its page.
    assert.deepEqual(readyCovers([request]), {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
