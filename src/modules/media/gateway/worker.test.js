// The gateway's access rules, with GitHub, the bucket and the Workers cache stood in: who may read and write, and that a
// GitHub Actions OIDC token counts only when GitHub signed it, for this gateway, from this repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

const REPO = 'owner/studio';
const ORIGIN = 'https://media.example.workers.dev';
const HASH = 'a'.repeat(64);

globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };

function bucket() {
  const objects = new Map();
  return {
    objects,
    head: async key => (objects.has(key) ? { size: objects.get(key).length } : null),
    get: async key => (objects.has(key) ? { size: 3, httpEtag: '"e"', body: objects.get(key) } : null),
    put: async (key, body) => objects.set(key, new Uint8Array(await new Response(body).arrayBuffer())),
  };
}

// GitHub's answer for each token: its repository visibility and permissions, or no access.
let github = {};
let jwks = { keys: [] };
globalThis.fetch = async url => {
  if (String(url).endsWith('/.well-known/jwks')) return Response.json(jwks);
  return new Response('', { status: 404 });
};
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url) === `https://api.github.com/repos/${REPO}`) {
    const token = new Headers(init?.headers).get('authorization')?.replace('Bearer ', '');
    return github[token] ? Response.json(github[token]) : new Response('', { status: 404 });
  }
  return realFetch(url, init);
};

function call(path, { token, method = 'GET', body, env = {} } = {}) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  if (body) headers['content-length'] = String(body.length);
  const request = new Request(`${ORIGIN}${path}`, { method, headers, body });
  return worker.fetch(request, { MEDIA: bucket(), REPO, VISIBILITY: 'private', ...env });
}

test('no credential: nothing in private mode, reading only in public mode', async () => {
  assert.equal((await call(`/files/${HASH}`)).status, 401);
  assert.deepEqual(await (await call('/access')).json(), { read: false, write: false, public: false });
  const open = await (await call('/access', { env: { VISIBILITY: 'public' } })).json();
  assert.deepEqual(open, { read: true, write: false, public: true });
});

test('a public repository needs push access to read; a private one needs read access', async () => {
  github = {
    owner: { private: false, permissions: { pull: true, push: true } },
    stranger: { private: false, permissions: { pull: true, push: false } },
  };
  assert.deepEqual(await (await call('/access', { token: 'owner' })).json(), { read: true, write: true, public: false });
  assert.deepEqual(await (await call('/access', { token: 'stranger' })).json(), { read: false, write: false, public: false });
  assert.equal((await call(`/files/${HASH}`, { token: 'stranger' })).status, 401);

  github = { reader: { private: true, permissions: { pull: true, push: false } } };
  assert.deepEqual(await (await call('/access', { token: 'reader' })).json(), { read: true, write: false, public: false });
  assert.equal((await call(`/files/${HASH}`, { token: 'reader', method: 'PUT', body: 'abc' })).status, 403);
  assert.deepEqual(await (await call('/access', { token: 'unknown' })).json(), { read: false, write: false, public: false });
});

test('an upload needs push access and is stored under its hash', async () => {
  github = { owner: { private: false, permissions: { pull: true, push: true } } };
  const MEDIA = bucket();
  const put = new Request(`${ORIGIN}/files/${HASH}`, {
    method: 'PUT',
    headers: { authorization: 'Bearer owner', 'content-length': '3' },
    body: 'abc',
  });
  assert.equal((await worker.fetch(put, { MEDIA, REPO, VISIBILITY: 'private' })).status, 201);
  assert.ok(MEDIA.objects.has(`sha256/${HASH}`));
});

async function actionsToken(claims, { sign = true } = {}) {
  const { privateKey, publicKey } = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  );
  jwks = { keys: [{ ...(await crypto.subtle.exportKey('jwk', publicKey)), kid: 'k1' }] };
  const part = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const body = `${part({ alg: 'RS256', kid: 'k1' })}.${part(claims)}`;
  const signature = sign
    ? Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(body))).toString('base64url')
    : 'AAAA';
  return `${body}.${signature}`;
}

const claims = {
  iss: 'https://token.actions.githubusercontent.com',
  aud: ORIGIN,
  repository: REPO,
  exp: Math.floor(Date.now() / 1000) + 300,
};

test('a GitHub Actions token reads only when signed, for this gateway, from this repository', async () => {
  const access = async token => (await call('/access', { token })).json();
  assert.deepEqual(await access(await actionsToken(claims)), { read: true, write: false, public: false });
  assert.equal((await access(await actionsToken({ ...claims, repository: 'someone/fork' }))).read, false);
  assert.equal((await access(await actionsToken({ ...claims, aud: 'https://elsewhere.example' }))).read, false);
  assert.equal((await access(await actionsToken({ ...claims, exp: 1 }))).read, false);
  assert.equal((await access(await actionsToken(claims, { sign: false }))).read, false);
});
