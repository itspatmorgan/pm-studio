// Releasing copies hosted files to the public shelf by hash and records each address in the folder's manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { pull, readManifest, status, updateManifest } from './media.ts';
import media from '../vite.ts';
import { release, shelfKey } from './release.ts';

const shelf = { bucket: 'shelf', url: 'https://media.example' };

function studio() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'release-'));
  const folder = path.join(root, 'src', 'systems', 'kit', 'hosted-media');
  fs.mkdirSync(path.join(folder, 'stills'), { recursive: true });
  const add = (name: string, body: string) => {
    fs.writeFileSync(path.join(folder, name), body);
    const sha256 = crypto.createHash('sha256').update(body).digest('hex');
    updateManifest(folder, files => ((files[name] = { sha256, size: body.length }), true));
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

test('a file released to be served from the shelf is not downloaded, and importing it gives its address', async () => {
  const { root, folder, add } = studio();
  const song = add('song.m4a', 'song');
  const options = { upload: () => {}, exists: async () => false, log: () => {} };
  // Released for another site first: the studio's own still carries it.
  await release(root, 'src', shelf, options);
  assert.equal(readManifest(folder).files['song.m4a'].from, undefined);
  await release(root, 'src', shelf, { ...options, serve: true });
  const address = `https://media.example/${song}.m4a`;
  assert.deepEqual(readManifest(folder).files['song.m4a'], { sha256: song, size: 4, released: address, from: 'shelf' });

  const plugin = media().find(({ name }) => name === 'studio-media-shelf') as unknown as {
    configResolved(config: { command: string }): void;
    resolveId(source: string, importer: string): string | null;
    load(id: string): string | null;
  };
  const from = path.join(root, 'src', 'systems', 'kit', 'record.ts');
  const ask = () => plugin.resolveId('./hosted-media/song.m4a', from);
  // While working, a copy that is here is used, and the shelf's when there is none.
  assert.equal(ask(), null);
  plugin.configResolved({ command: 'build' });
  assert.equal(plugin.load(ask()!), `export default "${address}"`);
  plugin.configResolved({ command: 'serve' });
  fs.rmSync(path.join(folder, 'song.m4a'));
  assert.equal(plugin.load(ask()!), `export default "${address}"`);
  assert.equal(plugin.resolveId('./hosted-media/other.m4a', from), null);

  // Nothing is asked of the gateway: there is nothing to download.
  assert.equal(await pull(root, { gateway: 'http://127.0.0.1:1', log: () => {} }), 0);
  assert.deepEqual((await status(root)).map(row => row.state), ['on the shelf']);
});
