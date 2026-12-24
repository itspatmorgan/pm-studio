import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

const ask = (range, { type = 'video/mp4', method = 'GET' } = {}) =>
  worker.fetch(new Request('https://studio.example/films/a/wide.mp4', { method, headers: range ? { Range: range } : {} }), {
    ASSETS: { fetch: async () => new Response(method === 'HEAD' ? null : '0123456789', { headers: { 'Content-Type': type } }) },
  });

test('a player gets the part of a video it asks for', async () => {
  for (const [range, part, where] of [['bytes=0-1', '01', '0-1'], ['bytes=7-', '789', '7-9'], ['bytes=-2', '89', '8-9'], ['bytes=8-99', '89', '8-9']]) {
    const answer = await ask(range);
    assert.equal(answer.status, 206);
    assert.equal(answer.headers.get('Content-Range'), `bytes ${where}/10`);
    assert.equal(await answer.text(), part);
  }
  assert.equal((await ask('bytes=10-')).status, 416);
});

test('a whole video says it can be asked for in parts, and anything else is left alone', async () => {
  const whole = await ask();
  assert.equal(whole.status, 200);
  assert.equal(whole.headers.get('Accept-Ranges'), 'bytes');
  assert.equal(await whole.text(), '0123456789');
  assert.equal((await ask('bytes=0-1', { method: 'HEAD' })).status, 200);
  assert.equal((await ask('bytes=0-1', { type: 'text/html' })).status, 200);
});

test('a song can be asked for in parts too', async () => {
  const answer = await ask('bytes=4-', { type: 'audio/mp4' });
  assert.equal(answer.status, 206);
  assert.equal(await answer.text(), '456789');
});

const HASH = 'a'.repeat(64);
const played = (name, { range, method = 'GET', stored = true, list = { [`${HASH}.m4a`]: 10 } } = {}) => {
  const asked = [];
  const env = {
    ASSETS: { fetch: async request => (assert.equal(new URL(request.url).pathname, '/hosted.json'), Response.json(list)) },
    HOSTED: {
      get: async (key, { range: part } = {}) => {
        asked.push(key);
        const body = '0123456789';
        return stored ? { body: part ? body.slice(part.offset, part.offset + part.length) : body } : null;
      },
    },
  };
  const request = new Request(`https://studio.example/hosted/${name}`, { method, headers: range ? { Range: range } : {} });
  return worker.fetch(request, env).then(answer => ({ answer, asked }));
};

test('a streamed file is read from the bucket, whole or in parts', async () => {
  const { answer, asked } = await played(`${HASH}.m4a`);
  assert.equal(answer.status, 200);
  assert.equal(answer.headers.get('Content-Type'), 'audio/mp4');
  assert.equal(await answer.text(), '0123456789');
  assert.deepEqual(asked, [`sha256/${HASH}`]);
  for (const [range, part, where] of [['bytes=0-1', '01', '0-1'], ['bytes=7-', '789', '7-9'], ['bytes=-2', '89', '8-9'], ['bytes=8-99', '89', '8-9']]) {
    const { answer } = await played(`${HASH}.m4a`, { range });
    assert.equal(answer.status, 206);
    assert.equal(answer.headers.get('Content-Range'), `bytes ${where}/10`);
    assert.equal(await answer.text(), part);
  }
  assert.equal((await played(`${HASH}.m4a`, { range: 'bytes=10-' })).answer.status, 416);
  assert.equal((await played(`${HASH}.m4a`, { method: 'HEAD' })).answer.headers.get('Content-Length'), '10');
});

test('nothing in the bucket is answered for unless the site uses it', async () => {
  for (const name of [`${'b'.repeat(64)}.m4a`, `${HASH}.html`, 'constructor', 'cache']) {
    const { answer, asked } = await played(name);
    assert.equal(answer.status, 404);
    assert.deepEqual(asked, []);
  }
  assert.equal((await played(`${HASH}.m4a`, { stored: false })).answer.status, 404);
  assert.equal((await played(`${HASH}.m4a`, { method: 'DELETE' })).answer.status, 405);
});
