import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { savedQuery } from '../node/saved.ts';
import { defineFunction, FunctionError, type StudioFunction } from '../lib/define.ts';
import { callPublished, type Database, visitorOf } from './worker.ts';

const ID = '0123456789abcdef';

// D1 is SQLite, so the real queries run here against the real tables.
function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(fs.readFileSync(new URL('./migrations/0001_functions.sql', import.meta.url), 'utf8'));
  const prepare = (sql: string, values: unknown[] = []) => ({
    bind: (...next: unknown[]) => prepare(sql, next),
    first: async () => sqlite.prepare(sql).get(...(values as string[])) ?? null,
    run: async () => sqlite.prepare(sql).run(...(values as string[])),
  });
  const db = { prepare, batch: async (all: { run(): Promise<unknown> }[]) => Promise.all(all.map(each => each.run())) };
  return { sqlite, db: db as unknown as Database };
}

const send = defineFunction({
  secrets: [],
  saves: ['_inbox'],
  published: { perVisitor: 2, perDay: 3 },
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
const published = {
  [ID]: { send: send as unknown as StudioFunction, local: { ...send, published: false } as unknown as StudioFunction },
};

const call = (
  db: Database | undefined,
  body: unknown,
  { name = 'send', from = '203.0.113.1', site = 'same-origin', method = 'POST' } = {},
) =>
  callPublished(
    new Request(`https://studio.example/__functions/${ID}/${name}`, {
      method,
      headers: { 'Sec-Fetch-Site': site, 'CF-Connecting-IP': from },
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    }),
    { FUNCTIONS: db, FUNCTIONS_SITE: 'live' },
    published,
  );

test('a published function saves to the database, and its folder can be read back', async () => {
  const { sqlite, db } = database();
  assert.equal((await call(db, { id: 'a' })).status, 200);
  const rows = sqlite.prepare(savedQuery(ID, '_inbox')!).all();
  assert.deepEqual(rows.map(row => ({ ...row })), [{ path: '_inbox/a.json', content: '{"id":"a"}' }]);
  for (const [id, folder] of [[ID, "_inbox' OR 1=1 --"], [ID, '../x'], ["' OR ''='", '_inbox']])
    assert.equal(savedQuery(id!, folder!), null);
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
  assert.equal((await call(db, {}, { method: 'GET' })).status, 405);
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
