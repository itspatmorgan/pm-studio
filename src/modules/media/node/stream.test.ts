// A streamed file stays in the bucket: a build needs only its address, and here it is played from the copy on this computer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { pull, readManifest, status, updateManifest } from './media.ts';
import { serveHosted, stream } from './stream.ts';
import media from '../vite.ts';

function studio(place = 'src/records') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stream-'));
  const folder = path.join(root, place, 'hosted-media');
  fs.mkdirSync(folder, { recursive: true });
  const body = '0123456789';
  const sha256 = crypto.createHash('sha256').update(body).digest('hex');
  const song = path.join(folder, 'song.m4a');
  fs.writeFileSync(song, body);
  updateManifest(folder, files => ((files['song.m4a'] = { sha256, size: body.length }), true));
  return { root, folder, song, body, sha256 };
}

test('a streamed file is not downloaded, and importing it gives its address', async () => {
  const { root, folder, song, sha256 } = studio();
  assert.deepEqual(stream(root, 'src'), ['src/records/hosted-media/song.m4a']);
  assert.deepEqual(stream(root, 'src'), []);
  assert.equal(readManifest(folder).files['song.m4a'].streamed, true);

  const plugin = media().find(({ name }) => name === 'studio-media-stream') as unknown as {
    configResolved(config: { command: string; base: string }): void;
    resolveId(source: string, importer: string): string | null;
    load(id: string): string | null;
    generateBundle(this: { emitFile(file: { fileName: string; source: string }): void }): void;
  };
  const ask = (file = 'song.m4a') => plugin.resolveId(`./hosted-media/${file}`, path.join(root, 'src/records/record.ts'));
  const address = `export default "/hosted/${sha256}.m4a"`;
  // While working, a copy that is here is used.
  plugin.configResolved({ command: 'serve', base: '/' });
  assert.equal(ask(), null);
  plugin.configResolved({ command: 'build', base: '/' });
  assert.equal(plugin.load(ask()!), address);
  plugin.configResolved({ command: 'serve', base: '/' });
  fs.rmSync(song);
  assert.equal(plugin.load(ask()!), address);
  assert.equal(ask('other.m4a'), null);
  // The site is told which files it may read.
  const emitted: { fileName: string; source: string }[] = [];
  plugin.generateBundle.call({ emitFile: file => emitted.push(file) });
  assert.deepEqual(emitted.map(({ fileName, source }) => [fileName, JSON.parse(source)]), [['hosted.json', { [`${sha256}.m4a`]: 10 }]]);

  // Nothing is asked of the gateway: there is nothing to download.
  assert.equal(await pull(root, { gateway: 'http://127.0.0.1:1', log: () => {} }), 0);
  assert.deepEqual((await status(root)).map(row => row.state), ['in the cloud']);
  assert.deepEqual(stream(root, 'src', false), ['src/records/hosted-media/song.m4a']);
  assert.deepEqual((await status(root)).map(row => row.state), ['missing here']);
});

test('here, a streamed file is downloaded when it is first played, and played in parts', async () => {
  const { root, song, body, sha256 } = studio();
  stream(root, 'src');
  fs.rmSync(song);
  let downloads = 0;
  const download = async (file: string) => (downloads++, fs.writeFileSync(file, body));
  const answer = serveHosted(root, download);
  const server = http.createServer((req, res) => void answer(req, res, () => res.writeHead(500).end())).listen(0, '127.0.0.1');
  await new Promise(done => server.once('listening', done));
  const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}/hosted/`;
  try {
    const parts = await Promise.all(['bytes=0-1', 'bytes=-2'].map(Range => fetch(`${at}${sha256}.m4a`, { headers: { Range } })));
    assert.deepEqual(await Promise.all(parts.map(part => part.text())), ['01', '89']);
    assert.equal(parts[0].status, 206);
    assert.equal(downloads, 1);
    assert.equal(await (await fetch(`${at}${sha256}.m4a`)).text(), body);
    assert.equal((await fetch(`${at}${'b'.repeat(64)}.m4a`)).status, 404);
  } finally {
    server.close();
  }
});

test('refuses a path with nothing hosted, and a file in public/', () => {
  const { root } = studio('public');
  assert.throws(() => stream(root, 'src'), /No hosted files/);
  assert.throws(() => stream(root, 'public'), /is in public/);
});
