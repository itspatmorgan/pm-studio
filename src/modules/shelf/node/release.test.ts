// Releasing writes each file's address without a sign-in; publishing copies what isn't on the shelf yet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { publish, record, shelfKey, unrecorded } from './release.ts';

const readManifest = (folder: string) => JSON.parse(fs.readFileSync(path.join(folder, 'media.json'), 'utf8'));
const shelf = { bucket: 'shelf', url: 'https://media.example', folders: ['src/systems/kit'] };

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

test('writes the address of every file in its folders, and again when one changes', () => {
  const { root, folder, add } = studio();
  const a = add('stills/a.WEBP', 'a');
  assert.deepEqual(record(root, { ...shelf, folders: ['src/elsewhere'] }), []);
  assert.deepEqual(record(root, shelf), ['src/systems/kit/hosted-media/stills/a.WEBP']);
  assert.equal(readManifest(folder).files['stills/a.WEBP'].released, `https://media.example/${shelfKey('a.WEBP', a)}`);
  assert.deepEqual(record(root, shelf), []);
  add('stills/a.WEBP', 'a new version');
  assert.equal(unrecorded(root, shelf).length, 1);
});

test('leaves saved exports, and what files were made from, private', () => {
  const { root, folder, add } = studio();
  for (const each of ['exports', 'sources']) fs.mkdirSync(path.join(folder, each));
  add('exports/draft.jpg', 'a draft');
  add('sources/hero-v01.mp4', 'a full version');
  assert.deepEqual(record(root, shelf), []);
  for (const file of ['exports/draft.jpg', 'sources/hero-v01.mp4']) assert.equal(readManifest(folder).files[file].released, undefined);
});

test('publishes only what is not on the shelf, by hash', async () => {
  const { root, add } = studio();
  const a = add('stills/a.WEBP', 'a');
  const b = add('b.mp4', 'b');
  record(root, shelf);
  const there = new Set([`https://media.example/${b}.mp4`]);
  const sent: string[] = [];
  const upload = (bucket: string, key: string, _file: string, type: string) => {
    sent.push(`${bucket}/${key} ${type}`);
    there.add(`https://media.example/${key}`);
  };
  const exists = async (url: string) => there.has(url);
  assert.deepEqual(await publish(root, shelf, { upload, exists }), ['src/systems/kit/hosted-media/stills/a.WEBP']);
  assert.deepEqual(sent, [`shelf/${a}.webp image/webp`]);
  assert.deepEqual(await publish(root, shelf, { upload, exists }), []);
});

test('refuses a file with no address, one that is not here as recorded, and an upload that never arrives', async () => {
  const { root, folder, add } = studio();
  add('a.png', 'a');
  const none = { upload: () => {}, exists: async () => false };
  await assert.rejects(publish(root, shelf, none), /no address yet/);
  record(root, shelf);
  await assert.rejects(publish(root, shelf, none), /doesn't answer/);
  fs.writeFileSync(path.join(folder, 'a.png'), 'changed');
  await assert.rejects(publish(root, shelf, none), /isn't here as recorded/);
});
