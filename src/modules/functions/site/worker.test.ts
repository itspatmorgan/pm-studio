import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { liveQuery } from '../node/live.ts';
import { PASS_HEADER } from '../lib/pass.ts';
import { defineFunction, FunctionError, type StudioFunction } from '../lib/define.ts';
import { callPublished, type Database, visitorOf } from './worker.ts';

const ID = '0123456789abcdef';

// D1 is SQLite, so the real queries run here against the real tables.
function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const file of ['0001_functions', '0002_passes'])
    sqlite.exec(fs.readFileSync(new URL(`./migrations/${file}.sql`, import.meta.url), 'utf8'));
  const prepare = (sql: string, values: unknown[] = []) => ({
    bind: (...next: unknown[]) => prepare(sql, next),
    first: async () => sqlite.prepare(sql).get(...(values as string[])) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...(values as string[])) }),
    run: async () => sqlite.prepare(sql).run(...(values as string[])),
  });
  const db = { prepare, batch: async (all: { run(): Promise<unknown> }[]) => Promise.all(all.map(each => each.run())) };
  return { sqlite, db: db as unknown as Database };
}

const send = defineFunction({
  secrets: [],
  saves: ['_inbox'],
  published: { perVisitor: 2, perDay: 3, shares: [] },
  input(body: unknown) {
    const id = (body as { id?: unknown } | null)?.id;
    if (typeof id !== 'string') throw new FunctionError('Say which.');
    return { id };
  },
  async run({ input, save }) {
    if (input.id === 'crash') throw new Error('private');
    await save(`_inbox/${input.id}.json`, JSON.stringify(input));
    return { id: input.id };
  },
});
const PICTURE = new Uint8Array([255, 216, 1, 2]);
const build = defineFunction({
  secrets: [],
  saves: ['_houses', 'pictures'],
  published: { perPass: 1, shares: ['_houses', 'pictures'] },
  input: (body: unknown) => body as { id: string; fails?: boolean },
  async run({ input, save, spend }) {
    await spend(5);
    if (input.fails) throw new FunctionError('It fell down.', 502);
    await save(`pictures/${input.id}.jpg`, PICTURE);
    await save(`_houses/${input.id}.json`, JSON.stringify(input));
    return { id: input.id };
  },
});
const published = {
  [ID]: {
    build: build as unknown as StudioFunction,
    send: send as unknown as StudioFunction,
    local: { ...send, published: false } as unknown as StudioFunction,
  },
};

const call = (
  db: Database | undefined,
  body: unknown,
  { name = 'send', from = '203.0.113.1', site = 'same-origin', method = 'POST', pass = '', cents = '100' } = {},
) =>
  callPublished(
    new Request(`https://studio.example/__functions/${ID}/${name}`, {
      method,
      headers: { 'Sec-Fetch-Site': site, 'CF-Connecting-IP': from, ...(pass && { [PASS_HEADER]: pass }) },
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    }),
    { FUNCTIONS: db, FUNCTIONS_SITE: 'live', FUNCTIONS_MONTHLY_CENTS: cents },
    published,
  );

test('a published function saves to the database, and its folder can be read back', async () => {
  const { sqlite, db } = database();
  assert.equal((await call(db, { id: 'a' })).status, 200);
  const rows = sqlite.prepare(liveQuery(ID, 'saved', '_inbox', {})!.sql).all();
  assert.deepEqual(rows.map(row => ({ ...row })), [{ path: '_inbox/a.json', content: '{"id":"a"}' }]);
  // Nobody can read it on the site.
  assert.equal((await call(db, {}, { method: 'GET', name: 'shared/_inbox' })).status, 404);
});

function withPass(uses = 2) {
  const { sqlite, db } = database();
  const query = liveQuery(ID, 'make-pass', '', { name: "Ana's; DROP TABLE passes", uses })!;
  sqlite.exec(query.sql);
  return { sqlite, db, pass: (query.answer([]) as { token: string }).token };
}
const left = async (db: Database, pass: string) =>
  ((await (await call(db, {}, { method: 'GET', name: 'pass', pass })).json()) as { pass: { name: string; left: object } | null }).pass;

test('a pass gives its uses and no more, even at once, and a failed call is given back', async () => {
  const { db, pass } = withPass();
  assert.deepEqual(await left(db, pass), { name: "Ana's; DROP TABLE passes", left: { build: 2 } });
  assert.equal((await call(db, { id: 'x', fails: true }, { name: 'build', pass })).status, 502);
  assert.deepEqual((await left(db, pass))!.left, { build: 2 });
  const burst = await Promise.all(['a', 'b', 'c'].map(id => call(db, { id }, { name: 'build', pass })));
  assert.deepEqual(burst.map(answer => answer.status).sort(), [200, 200, 429]);
  assert.deepEqual((await left(db, pass))!.left, { build: 0 });
});

test('without a pass that works, there’s no building', async () => {
  const { sqlite, db, pass } = withPass();
  for (const wrong of ['', 'nope']) assert.equal((await call(db, { id: 'a' }, { name: 'build', pass: wrong })).status, 403);
  sqlite.exec(liveQuery(ID, 'switch-pass', '', { token: pass, isOff: true })!.sql);
  assert.equal((await call(db, { id: 'a' }, { name: 'build', pass })).status, 403);
  assert.equal(await left(db, pass), null);
  sqlite.exec(liveQuery(ID, 'switch-pass', '', { token: pass, isOff: false })!.sql);
  assert.equal((await call(db, { id: 'a' }, { name: 'build', pass })).status, 200);
});

test('spending stops at the month’s cap, and with no cap set there’s none', async () => {
  const { sqlite, db, pass } = withPass(10);
  const answers = await Promise.all(['a', 'b', 'c'].map(id => call(db, { id }, { name: 'build', pass, cents: '12' })));
  assert.deepEqual(answers.map(answer => answer.status).sort(), [200, 200, 429]);
  assert.equal(sqlite.prepare('SELECT cents FROM spending').get()!.cents, 10);
  assert.equal((await call(db, { id: 'd' }, { name: 'build', pass, cents: '' })).status, 429);
  assert.equal((await call(database().db, { id: 'd' }, { name: 'build', pass, cents: '4' })).status, 403);
  // A call that never got to spend is given back too.
  assert.deepEqual((await left(db, pass))!.left, { build: 8 });
});

test('what’s shared can be read by anyone, replaced only with the pass that made it, and taken down', async t => {
  t.mock.method(console, 'error', () => {});
  const { sqlite, db, pass } = withPass();
  const other = liveQuery(ID, 'make-pass', '', { name: 'Rui', uses: 1 })!;
  sqlite.exec(other.sql);
  await call(db, { id: 'a' }, { name: 'build', pass });
  const get = (name: string) => call(db, {}, { method: 'GET', name });
  assert.deepEqual(await (await get('shared/_houses')).json(), { files: [{ path: '_houses/a.json', content: '{"id":"a"}' }] });
  const picture = await get('shared/pictures/a.jpg');
  assert.equal(picture.headers.get('Content-Type'), 'image/jpeg');
  assert.deepEqual(new Uint8Array(await picture.arrayBuffer()), PICTURE);
  assert.equal((await call(db, { id: 'a' }, { name: 'build', pass: (other.answer([]) as { token: string }).token })).status, 500);
  assert.equal((await call(db, { id: 'a' }, { name: 'build', pass })).status, 200);
  sqlite.exec(liveQuery(ID, 'remove', '', { files: ['_houses/a.json', 'pictures/a.jpg'] })!.sql);
  assert.equal((await get('shared/pictures/a.jpg')).status, 404);
  assert.deepEqual(await (await get('shared/_houses')).json(), { files: [] });
});

test('only whole, checked requests reach the live database', () => {
  const refused: [string, string, string, object][] = [
    [ID, 'saved', "_inbox' OR 1=1 --", {}],
    [ID, 'saved', '../x', {}],
    ["' OR ''='", 'saved', '_inbox', {}],
    [ID, 'remove', '', { files: ["a/b'"] }],
    [ID, 'remove', '', { files: [] }],
    [ID, 'make-pass', '', { name: ' ', uses: 5 }],
    [ID, 'make-pass', '', { name: 'Ana', uses: '5; DROP' }],
    [ID, 'switch-pass', '', { token: "'", isOff: true }],
    [ID, 'anything', '', {}],
  ];
  for (const [id, action, folder, body] of refused) assert.equal(liveQuery(id, action, folder, body as never), null, action);
});

test('each visitor has a limit, everyone together has one, and only calls that are taken count', async () => {
  const { sqlite, db } = database();
  const statuses = async (...calls: Promise<Response>[]) => (await Promise.all(calls)).map(answer => answer.status);
  assert.deepEqual(await statuses(call(db, {}), call(db, {}), call(db, {})), [400, 400, 400]);
  // All at once, so the count has to hold against a burst.
  const burst = await statuses(...['a', 'b', 'c', 'd'].map(id => call(db, { id })));
  assert.deepEqual(burst.sort(), [200, 200, 429, 429]);
  assert.equal((await call(db, { id: 'e' }, { from: '203.0.113.2' })).status, 200);
  assert.equal((await call(db, { id: 'f' }, { from: '203.0.113.3' })).status, 429);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM saved').get()!.n, 3);
  assert.doesNotMatch(JSON.stringify(sqlite.prepare('SELECT * FROM calls').all()), /203\.0/);
});

test('yesterday’s counts and salt are deleted', async () => {
  const { sqlite, db } = database();
  sqlite.exec("INSERT INTO calls VALUES ('2000-01-01', 'x', 'y', 9); INSERT INTO salts VALUES ('2000-01-01', 's')");
  await call(db, { id: 'a' });
  for (const table of ['calls', 'salts']) assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM ${table} WHERE day < '2001'`).get()!.n, 0);
});

test('only the site itself can call one, and only one that’s published', async () => {
  const { db } = database();
  assert.equal((await call(db, { id: 'a' }, { site: 'cross-site' })).status, 403);
  for (const [method, status] of [['GET', 404], ['PUT', 405]] as const) assert.equal((await call(db, {}, { method })).status, status);
  for (const name of ['local', 'none', 'constructor', 'send/more']) assert.equal((await call(db, { id: 'a' }, { name })).status, 404);
  assert.equal((await call(db, { id: 'x'.repeat(70_000) })).status, 413);
});

test('a failure says nothing private', async t => {
  t.mock.method(console, 'error', () => {});
  const { db } = database();
  for (const answer of [await call(db, { id: 'crash' }), await call(undefined, { id: 'a' })]) {
    assert.ok(answer.status >= 500);
    assert.deepEqual(await answer.json(), { error: 'That didn’t work. Try again in a moment.' });
  }
});

test('an IPv6 visitor is their network', () => {
  assert.equal(visitorOf('2001:db8:0:7:aaaa::1'), '2001:db8:0:7');
  assert.equal(visitorOf('2001:0db8::1'), '2001:db8:0:0');
  assert.equal(visitorOf('203.0.113.1'), '203.0.113.1');
});
