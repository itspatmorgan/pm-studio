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
