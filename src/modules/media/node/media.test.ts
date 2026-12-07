// Media's round trip against a stand-in gateway: a hosted file is uploaded once, recorded in its folder's manifest and
// .gitignore, restored on pull, refused when it comes back different, and dropped from the manifest when deleted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { configProblems, forget, hostedFolderOf, pull, push, readManifest, status } from './media.ts';

// The stand-in gateway's credential. A GitHub Actions job that may ask for an OIDC token (the build job, to pull hosted
// files) would otherwise send that first, which the stand-in doesn't know.
process.env.GITHUB_TOKEN = 'test-token';
delete process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
delete process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;

async function gateway(corrupt = false) {
  const store = new Map<string, Buffer>();
  const server = http.createServer(async (req, res) => {
    const hash = req.url!.replace('/files/', '');
    if (req.headers.authorization !== 'Bearer test-token') return res.writeHead(401).end();
    if (req.method === 'PUT') {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(chunk as Buffer);
      const body = Buffer.concat(chunks);
      if (crypto.createHash('sha256').update(body).digest('hex') !== hash) return res.writeHead(400).end();
      store.set(hash, body);
      return res.writeHead(201).end();
    }
    const stored = store.get(hash);
    if (!stored) return res.writeHead(404).end();
    const body = corrupt ? Buffer.from('not it') : stored;
    res.writeHead(200, { 'content-length': body.length });
    res.end(req.method === 'HEAD' ? undefined : body);
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { url, store, close: () => server.close() };
}

function studio() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'media-test-'));
  const folder = path.join(root, 'src/prototypes/someone/demo/hosted-media');
  fs.mkdirSync(folder, { recursive: true });
  const clip = path.join(folder, 'clip.mp4');
  fs.writeFileSync(clip, crypto.randomBytes(200_000));
  return { root, folder, clip };
}

const quiet = () => {};

test('push uploads once, records the file and ignores it in Git; pull restores it', async t => {
  const gw = await gateway();
  t.after(gw.close);
  const { root, folder, clip } = studio();

  assert.deepEqual((await status(root)).map(r => r.state), ['not uploaded']);
  assert.equal(await push(root, { gateway: gw.url, log: quiet }), 1);
  assert.equal(await push(root, { gateway: gw.url, log: quiet }), 0, 'an unchanged file is not sent again');
  const entry = readManifest(folder).files['clip.mp4'];
  assert.equal(entry.size, 200_000);
  assert.equal(gw.store.size, 1);
  assert.ok(readManifest(folder).about, 'the manifest says what the folder is');
  assert.match(fs.readFileSync(path.join(folder, '.gitignore'), 'utf8'), /^\*$/m);

  const original = fs.readFileSync(clip);
  fs.rmSync(clip);
  assert.deepEqual((await status(root)).map(r => r.state), ['missing here']);
  assert.equal(await pull(root, { gateway: gw.url, log: quiet }), 1);
  assert.deepEqual(fs.readFileSync(clip), original);
  assert.deepEqual((await status(root)).map(r => r.state), ['uploaded']);
});

test('pull refuses a file that comes back different from its manifest', async t => {
  const good = await gateway();
  t.after(good.close);
  const { root, clip } = studio();
  await push(root, { gateway: good.url, log: quiet });
  const bad = await gateway(true);
  t.after(bad.close);
  for (const [hash, body] of good.store) bad.store.set(hash, body);
  fs.rmSync(clip);
  await assert.rejects(pull(root, { gateway: bad.url, log: quiet }), /different from its manifest/);
  assert.equal(fs.existsSync(clip), false);
});

test('deleting a hosted file drops it from the manifest; the manifest and .gitignore are not hosted files', async t => {
  const gw = await gateway();
  t.after(gw.close);
  const { root, folder, clip } = studio();
  await push(root, { gateway: gw.url, log: quiet });
  assert.equal(hostedFolderOf(path.join(folder, 'media.json')), undefined);
  assert.equal(hostedFolderOf(path.join(folder, '.gitignore')), undefined);
  assert.equal(hostedFolderOf(clip), folder);
  fs.rmSync(clip);
  assert.equal(forget(clip), true);
  assert.deepEqual(readManifest(folder).files, {});
});

test('config is validated, with an empty gateway allowed until setup', () => {
  const whole = { gateway: '', repo: 'owner/name', bucket: 'b', worker: 'w', visibility: 'private' as const, branch: 'main', keepDays: 30 };
  assert.deepEqual(configProblems(whole), []);
  assert.equal(configProblems({ ...whole, visibility: 'open' as never }).length, 1);
  assert.equal(configProblems({ ...whole, repo: 'name' }).length, 1);
  assert.equal(configProblems({ ...whole, gateway: 'http://insecure.example' }).length, 1);
  assert.equal(configProblems({ ...whole, keepDays: 0 }).length, 1);
  assert.equal(configProblems({ gateway: '' }).length, 6);
});

test('hosted files keep Media from being turned off; an empty studio does not', async t => {
  const { default: uses } = await import('../uses.ts');
  const gw = await gateway();
  t.after(gw.close);
  const { root } = studio();
  assert.deepEqual(uses({ root }), [], 'files not uploaded yet are not hosted');
  await push(root, { gateway: gw.url, log: quiet });
  const [reason] = uses({ root });
  assert.match(reason, /hosts 1 file in src\/prototypes\/someone\/demo\/hosted-media/);
});
