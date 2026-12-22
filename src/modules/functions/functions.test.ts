import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { functionFile, functionProblems, isFunctionFile, publishable, writeInPrototype } from './files.ts';
import { defineFunction, FunctionError } from './lib/define.ts';
import { maySave, runFunction } from './run.ts';

const greet = defineFunction({
  secrets: ['KEY'],
  saves: [],
  published: false,
  input(body: unknown) {
    const name = (body as { name?: unknown } | null)?.name;
    if (typeof name !== 'string') throw new FunctionError('Say who to greet.');
    return { name };
  },
  run: ({ input, secrets }) => {
    if (input.name === 'crash') throw new Error(`private ${secrets.KEY}`);
    if (input.name === 'busy') throw new FunctionError('Try again later.', 429);
    return { hello: input.name, given: Object.keys(secrets) };
  },
});

function call(body: unknown, env: Record<string, string> = { KEY: 'k', OTHER: 'o' }) {
  const reported: unknown[] = [];
  const answer = runFunction(greet as never, {
    name: 'greet',
    body,
    secret: name => env[name],
    write: async () => {},
    spend: async () => {},
    report: error => reported.push(error),
  });
  return answer.then(result => ({ ...result, reported }));
}

test('a function gets its checked input and only the secrets it names', async () => {
  const { status, body } = await call({ name: 'Ana' });
  assert.equal(status, 200);
  assert.deepEqual(body, { hello: 'Ana', given: ['KEY'] });
});

test('bad input, a missing secret and a FunctionError answer with their sentence', async () => {
  assert.deepEqual((await call({})).body, { error: 'Say who to greet.' });
  const missing = await call({ name: 'Ana' }, {});
  assert.equal(missing.status, 503);
  assert.match(JSON.stringify(missing.body), /Add KEY to \.env\.local/);
  assert.equal((await call({ name: 'busy' })).status, 429);
});

test('any other error is reported, and its message is kept from the browser', async () => {
  const { status, body, reported } = await call({ name: 'crash' });
  assert.equal(status, 500);
  assert.doesNotMatch(JSON.stringify(body), /private/);
  assert.equal(reported.length, 1);
});

test('functions are found by permanent ID, and misplaced or unnamed ones are reported', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'functions-'));
  try {
    const prototype = path.join(root, 'src/prototypes/ana/demo');
    const write = (file: string, text: string) => {
      fs.mkdirSync(path.dirname(path.join(prototype, file)), { recursive: true });
      fs.writeFileSync(path.join(prototype, file), text);
    };
    write('meta.json', '{ "studioId": "0123456789abcdef" }');
    write('_functions/tile.ts', 'export default defineFunction({});');
    write('_functions/_helper.ts', '');
    assert.equal(functionFile(root, '0123456789abcdef', 'tile'), path.join(prototype, '_functions/tile.ts'));
    for (const name of ['_helper', '../meta', 'none', ''])
      assert.equal(functionFile(root, '0123456789abcdef', name), null);
    assert.equal(functionFile(root, 'fedcba9876543210', 'tile'), null);
    assert.deepEqual(functionProblems(root), []);
    assert.deepEqual(publishable(root), [
      { studioId: '0123456789abcdef', functions: [{ name: 'tile', file: path.join(prototype, '_functions/tile.ts') }] },
    ]);
    write('meta.json', '{ "studioId": "0123456789abcdef", "status": "archived" }');
    assert.deepEqual(publishable(root), []);
    write('meta.json', '{ "studioId": "0123456789abcdef" }');

    write('_functions/BadName.ts', '');
    write('_functions/empty.ts', '');
    write('views/_functions/deep.ts', '');
    assert.equal(functionProblems(root).length, 3);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('only files in a _functions folder are server code', () => {
  assert.ok(isFunctionFile('src/prototypes/ana/demo/_functions/tile.ts'));
  assert.ok(!isFunctionFile('src/prototypes/ana/demo/_components/functions.tsx'));
});

test('a function saves only inside the folders it names', () => {
  const folders = ['_houses', 'hosted-media/houses'];
  for (const file of ['_houses/a.json', 'hosted-media/houses/a.jpg']) assert.ok(maySave(folders, file), file);
  for (const file of [
    'meta.json',
    '_houses',
    '_houses-old/a.json',
    'hosted-media/a.jpg',
    '_houses/../meta.json',
    '/_houses/a.json',
    '_houses//a.json',
  ])
    assert.ok(!maySave(folders, file), file);
});

test('a saved file replaces the last one, and a link out of the prototype is refused', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'functions-'));
  try {
    const prototype = path.join(root, 'demo');
    fs.mkdirSync(prototype);
    writeInPrototype(prototype, '_houses/a.json', 'one');
    writeInPrototype(prototype, '_houses/a.json', 'two');
    assert.equal(fs.readFileSync(path.join(prototype, '_houses/a.json'), 'utf8'), 'two');
    assert.deepEqual(fs.readdirSync(path.join(prototype, '_houses')), ['a.json']);
    fs.mkdirSync(path.join(root, 'outside'));
    fs.symlinkSync(path.join(root, 'outside'), path.join(prototype, 'linked'));
    assert.throws(() => writeInPrototype(prototype, 'linked/a.json', 'x'), /inside its prototype/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
