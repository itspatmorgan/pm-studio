// Releasing copies hosted files to the public shelf by hash and records each address in the folder's manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { release, shelfKey } from './release.ts';

const readManifest = (folder: string) => JSON.parse(fs.readFileSync(path.join(folder, 'media.json'), 'utf8'));
const shelf = { bucket: 'shelf', url: 'https://media.example' };

function studio() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'release-'));
  const folder = path.join(root, 'src', 'systems', 'kit', 'hosted-media');
  fs.mkdirSync(path.join(folder, 'stills'), { recursive: true });
  const files: Record<string, { sha256: string; size: number }> = {};
  const add = (name: string, body: string) => {
    fs.writeFileSync(path.join(folder, name), body);
    const sha256 = crypto.createHash('sha256').update(body).digest('hex');
    files[name] = { sha256, size: body.length };
    fs.writeFileSync(path.join(folder, 'media.json'), JSON.stringify({ files }));
    return sha256;
  };
  return { root, folder, add };
}

test('releases files under a path once, by hash, and records their addresses', async () => {
  const { root, folder, add } = studio();
  const a = add('stills/a.WEBP', 'a');
  add('other.mp4', 'b');
  const sent: string[] = [];
  const upload = (bucket: string, key: string, _file: string, type: string) => sent.push(`${bucket}/${key} ${type}`);
  const n = await release(root, 'src/systems/kit/hosted-media/stills', shelf, { upload, exists: async () => false, log: () => {} });
  assert.equal(n, 1);
  assert.deepEqual(sent, [`shelf/${a}.webp image/webp`]);
  const files = readManifest(folder).files;
  assert.equal(files['stills/a.WEBP'].released, `https://media.example/${shelfKey('a.WEBP', a)}`);
  assert.equal(files['other.mp4'].released, undefined);
  // Released already: nothing is sent again.
  assert.equal(await release(root, 'src/systems/kit', shelf, { upload, exists: async () => true, log: () => {} }), 0);
  assert.equal(sent.length, 1);
  assert.ok(readManifest(folder).files['other.mp4'].released);
});

test('refuses a file that is not here as recorded, and a studio with no shelf', async () => {
  const { root, folder, add } = studio();
  add('a.png', 'a');
  fs.writeFileSync(path.join(folder, 'a.png'), 'changed');
  await assert.rejects(release(root, 'src', shelf, { upload: () => {}, exists: async () => false, log: () => {} }), /isn't here as recorded/);
  await assert.rejects(release(root, 'src', { bucket: '', url: '' }), /No public shelf/);
});
