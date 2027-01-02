// The dev server's own file routes (build/files/routes.ts), asked the way the app asks: what each answers, and who it
// refuses. Downloading is a build of its own (prototypes/node/download.js), so it isn't asked for here. A studio of two people, with an Admin who is neither.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { artifactFixture } from './fixtures/artifacts.js';

test('file routes answer the app, and refuse whoever may not change what they name', () => {
  const fixture = artifactFixture();
  try {
    fixture.run('src/platform/node/cli/studio.js', 'identify', fixture.base, '--yes');
    fixture.write('ask.js', ASK);
    const said = fixture.run('ask.js');
    if (process.env.FILE_ROUTES_LOG) fs.writeFileSync(process.env.FILE_ROUTES_LOG, said);
    const answers = Object.fromEntries(
      said
        .split('\n')
        .filter(line => line.startsWith('{'))
        .map(line => JSON.parse(line))
        .map(({ name, ...answer }) => [name, answer]),
    );
    const expect = (status, ...names) => {
      for (const name of names)
        assert.equal(answers[name]?.status, status, `${name}: ${JSON.stringify(answers[name])}`);
    };

    expect(200, 'me', 'files', 'read', 'reveal', 'editor', 'documentation read');
    assert.deepEqual(answers.me.body, { key: 'artifact-fixture', name: 'Artifact Fixture' });
    expect(
      404,
      'files of nothing',
      'files outside',
      'read nothing',
      'read outside',
      'reveal outside',
      'editor outside',
    );

    // Your own: saved only over the version you read, with its permanent ID kept.
    expect(200, 'write', 'create', 'rename', 'move', 'reorder', 'retitle', 'delete', 'image');
    expect(409, 'write over a newer version', 'write another identity', 'write no identity');
    assert.equal(answers['write over a newer version'].body.code, 'changed');
    assert.equal(answers['write another identity'].body.code, 'identity');
    expect(413, 'write too much');
    expect(400, 'create twice', 'unknown change', 'image that is not one', 'components');
    assert.equal(answers.move.events.filter(event => event === 'studio:moves').length, 1);

    // Someone else's is read, and not changed in any way.
    expect(200, 'their files', 'their text');
    expect(
      403,
      ...['write', 'op', 'image', 'rename', 'duplicate', 'delete'].map(name => `${name} theirs`),
      ...['write', 'op', 'duplicate', 'delete'].map(name => `${name} shared`),
      'documentation write',
    );
    assert.deepEqual(answers.theirs.body, answers['theirs after'].body);

    expect(200, 'new prototype', 'duplicate', 'rename prototype', 'delete prototype');
    expect(400, 'new prototype with no title');
    for (const name of ['new prototype', 'duplicate', 'rename prototype', 'delete prototype', 'create'])
      assert.deepEqual([answers[name].manifest, answers[name].events.includes('studio:manifest')], [true, true], name);

    // Nobody set up changes nothing.
    expect(403, 'write as nobody', 'delete as nobody');
    expect(400, 'new prototype as nobody');
    expect(403, 'another site');
    expect(0, 'no such route');
  } finally {
    fixture.dispose();
  }
});

const ASK = `
import fs from 'node:fs'; import path from 'node:path'; import { Readable } from 'node:stream'; import { pathToFileURL } from 'node:url';
import filesPlugin from './src/platform/node/build/vite-files-plugin.js';
import { writeProfiles } from './src/platform/node/lib/fixtures/contributors.js';

// Nothing here opens a window: the system's file browser and editors are stand-ins.
const bin = path.resolve('bin'); fs.mkdirSync(bin);
for (const name of ['xdg-open', 'open', 'code']) fs.writeFileSync(path.join(bin, name), '#!/bin/sh\\n', { mode: 0o755 });
process.env.PATH = bin + path.delimiter + process.env.PATH; process.env.LAUNCH_EDITOR = 'code';

writeProfiles(process.cwd(), { someone: { name: 'Someone' }, boss: { name: 'Boss' } });
const profile = key => JSON.parse(fs.readFileSync('contributors/' + key + '.json', 'utf8'));
const config = JSON.parse(fs.readFileSync('studio.config.json', 'utf8'));
fs.writeFileSync('studio.config.json', JSON.stringify({ ...config, usage: 'team', admins: [profile('boss').studioId] }));
const mine = 'src/prototypes/artifact-fixture/mixed', theirs = 'src/prototypes/someone/theirs';
fs.cpSync(mine, theirs, { recursive: true });
// A copy with permanent IDs of its own.
for (const file of fs.readdirSync(theirs, { recursive: true }).map(file => path.join(theirs, file)))
  if (fs.statSync(file).isFile())
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\\b[a-z0-9]{16}\\b/g, id => [...id].reverse().join('')));
const meta = JSON.parse(fs.readFileSync(theirs + '/meta.json', 'utf8'));
fs.writeFileSync(theirs + '/meta.json', JSON.stringify({ ...meta, ownerContributorId: profile('someone').studioId }));

let handler, events = [], watch = {};
await filesPlugin().configureServer({
  middlewares: { use: (_path, fn) => { handler = fn; } },
  watcher: { on: (event, fn) => { (watch[event] ??= []).push(fn); }, off() {} },
  ws: { send: ({ event }) => events.push(event) },
  config: { logger: { error: console.error, warn() {}, info() {} } },
  ssrLoadModule: file => import(pathToFileURL(file).href),
});
const ask = async (name, method, url, body, site = 'same-origin') => {
  const req = Readable.from(body === undefined ? [] : [Buffer.isBuffer(body) ? body : JSON.stringify(body)]);
  Object.assign(req, { method, url, headers: { 'sec-fetch-site': site, 'x-studio-tab': 'tab' } });
  const headers = {}, res = { statusCode: 0, setHeader: (key, value) => { headers[key] = value; }, end(text) { this.text = text; } };
  res.statusCode = 200; events = [];
  let passed = false;
  await handler(req, res, () => { passed = true; });
  const type = headers['Content-Type'];
  const { manifest, ...rest } = type === 'application/json' ? JSON.parse(res.text) : { length: res.text?.length };
  console.log(JSON.stringify({ name, status: passed ? 0 : res.statusCode, type, body: rest, manifest: Boolean(manifest), events }));
  return rest;
};
const own = { contributor: 'artifact-fixture', prototype: 'mixed' }, other = { contributor: 'someone', prototype: 'theirs' };
const shared = { contributor: 'system-content', prototype: 'studio:context' };
const query = (folder, more = {}) => '?' + new URLSearchParams({ ...folder, ...more });
const get = (name, url) => ask(name, 'GET', url), post = (name, url, body) => ask(name, 'POST', url, body);

await get('me', '/me');
await get('files', '/files' + query(own)); await get('files of nothing', '/files' + query({ ...own, prototype: 'nothing' }));
await get('files outside', '/files' + query({ ...own, prototype: '..' }));
const read = await get('read', '/file' + query(own, { path: 'main.tsx' }));
await get('read nothing', '/file' + query(own, { path: 'nothing.tsx' })); await get('read outside', '/file' + query(own, { path: '../../../platform/README.md' }));
await post('reveal', '/reveal', { ...own, path: 'main.tsx' }); await post('reveal outside', '/reveal', { ...own, path: '../..' });
await post('editor', '/editor', { path: mine + '/main.tsx' }); await post('editor outside', '/editor', { path: 'package.json' });

const write = (name, more) => post(name, '/write', { ...own, path: 'main.tsx', base: read.version, content: read.content, ...more });
await write('write over a newer version', { base: 'older' });
await write('write another identity', { content: read.content.replace(/[a-z0-9]{16}/, '0123456789abcdef') });
await write('write no identity', { content: 'export default null' });
await write('write too much', { content: 'x'.repeat(800 * 1024) });
await write('write', { content: read.content + '\\n' });

const op = (name, more) => post(name, '/op', { ...own, ...more });
await op('create', { op: 'create', path: '', name: 'new.md' }); await op('create twice', { op: 'create', path: '', name: 'new.md' });
await op('rename', { op: 'rename', path: 'new.md', name: 'renamed.md' });
await op('create folder', { op: 'create', path: '', name: 'folder', dir: true });
await op('move', { op: 'move', path: 'renamed.md', to: 'folder' });
await op('reorder', { op: 'reorder', path: 'notes.md', before: 'main.tsx' });
await op('retitle', { op: 'meta', title: 'Mixed again' }); await op('unknown change', { op: 'explode', path: 'notes.md' });
await op('delete', { op: 'delete', path: 'folder' }); await op('components', { op: 'create', contributor: 'systems' });
const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
await post('image', '/image' + query(own, { name: 'A shot.png' }), png);
await post('image that is not one', '/image' + query(own, { name: 'a.png' }), Buffer.from('not an image at all'));

await get('their files', '/files' + query(other)); const text = await get('their text', '/file' + query(other, { path: 'main.tsx' }));
await get('theirs', '/files' + query(other));
await post('write theirs', '/write', { ...other, path: 'main.tsx', base: text.version, content: text.content });
await post('op theirs', '/op', { ...other, op: 'delete', path: 'main.tsx' });
await post('image theirs', '/image' + query(other, { name: 'a.png' }), png);
await post('rename theirs', '/prototype-rename', { ...other, title: 'Mine' });
await post('duplicate theirs', '/prototype-duplicate', { ...other, title: 'Mine', system: null });
await post('delete theirs', '/prototype-delete', other);
await get('theirs after', '/files' + query(other));
const context = await get('shared files', '/files' + query(shared)), page = context.files.find(file => file.name.endsWith('.md'))?.path;
const sharedText = await get('shared text', '/file' + query(shared, { path: page }));
await post('write shared', '/write', { ...shared, path: page, base: sharedText.version, content: sharedText.content });
await post('op shared', '/op', { ...shared, op: 'create', path: '', name: 'x.md' });
await post('duplicate shared', '/prototype-duplicate', { ...shared, title: 'x', system: null }); await post('delete shared', '/prototype-delete', shared);
await post('documentation read', '/documentation', { action: 'read', path: 'src/platform/README.md' });
await post('documentation nothing', '/documentation', { action: 'read', path: 'package.json' });
await post('documentation write', '/documentation', { action: 'write', path: 'src/platform/README.md', content: '# No' });

await post('new prototype', '/prototype', { title: 'Brand new', system: null }); await post('new prototype with no title', '/prototype', { title: '' });
await post('duplicate', '/prototype-duplicate', { ...own, title: 'A copy', system: null });
await post('rename prototype', '/prototype-rename', { contributor: own.contributor, prototype: 'a-copy', title: 'Another name' });
await post('delete prototype', '/prototype-delete', { contributor: own.contributor, prototype: 'another-name' });
await ask('another site', 'GET', '/me', undefined, 'cross-site'); await get('no such route', '/nothing'); await get('wrong method', '/op');

// Nobody: the profile this machine works as is gone.
fs.rmSync('contributors/artifact-fixture.json');
for (const fn of watch.change ?? []) fn(path.resolve('contributors/artifact-fixture.json'));
await get('me as nobody', '/me');
await post('write as nobody', '/write', { ...other, path: 'main.tsx', base: text.version, content: text.content });
await post('delete as nobody', '/prototype-delete', other); await post('new prototype as nobody', '/prototype', { title: 'x' });
`;
