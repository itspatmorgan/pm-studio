// How Media says a file stands, asked the way the app asks (#studio/server), in a made-up studio.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { callRoute } from '#studio/server';
import routes from './server.ts';

const FOLDER = 'src/prototypes/ana/onboarding/hosted-media';

function studio(t: { after(done: () => void): void }) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'media-status-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (file: string, text: string) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  const entry = (text: string) => ({ sha256: createHash('sha256').update(text).digest('hex'), size: text.length });
  write(`${FOLDER}/kept.webp`, 'kept');
  write(`${FOLDER}/exports/démo clip.webp`, 'new drawing');
  write(`${FOLDER}/new.webp`, 'new');
  write('src/prototypes/ana/onboarding/images/plain.webp', 'in Git');
  write(
    `${FOLDER}/media.json`,
    JSON.stringify({
      files: { 'kept.webp': entry('kept'), 'exports/démo clip.webp': entry('old drawing'), 'gone.webp': entry('gone') },
    }),
  );
  return root;
}

const asker = { key: 'ana', id: 'a'.repeat(16), role: 'contributor' as const };
const ask = (root: string, body: unknown) => callRoute(routes, 'status', { root, asker, body });

test('a hosted file says whether it matches what the team has; a file in Git says nothing', async t => {
  const root = studio(t);
  const files = ['kept.webp', 'exports/démo clip.webp', 'new.webp', 'gone.webp'].map(name => `${FOLDER}/${name}`);
  const { status, body } = await ask(root, {
    paths: [...files, 'src/prototypes/ana/onboarding/images/plain.webp', `${FOLDER}/never.webp`],
  });
  assert.equal(status, 200);
  assert.deepEqual(body, {
    files: {
      [files[0]]: 'uploaded',
      [files[1]]: 'changed here',
      [files[2]]: 'not uploaded',
      [files[3]]: 'missing here',
    },
    ready: false,
  });
});

test('a path outside the repository is refused', async t => {
  const root = studio(t);
  for (const paths of [['../hosted-media/a.png'], ['/etc/hosted-media/a.png'], ['a/../../b'], 'a', [1]])
    assert.equal((await ask(root, { paths })).status, 400, JSON.stringify(paths));
});

test('a prototype’s files are listed for anyone, and only who can change it deletes them', async t => {
  const root = studio(t);
  const dir = path.join(root, 'src/prototypes/ana/onboarding');
  const item = 'p'.repeat(16);
  fs.writeFileSync(
    path.join(dir, 'meta.json'),
    JSON.stringify({ formatVersion: 1, studioId: item, ownerContributorId: asker.id, title: 'Onboarding' }),
  );
  fs.mkdirSync(path.join(root, 'contributors'));
  fs.writeFileSync(
    path.join(root, 'contributors/ana.json'),
    JSON.stringify({
      formatVersion: 1,
      studioId: asker.id,
      name: 'Ana',
      github: '',
      email: '',
      preferences: { onboarding: { welcomeDismissed: false } },
    }),
  );
  fs.writeFileSync(path.join(dir, 'start.tsx'), `import kept from './hosted-media/kept.webp';`);
  const kai = { key: 'kai', id: 'k'.repeat(16), role: 'contributor' as const };
  const call = (who: typeof asker, name: string, body: object) =>
    callRoute(routes, name, { root, prototypes: true, asker: who, body: { item, ...body } });

  const listed = (await call(kai, 'files', {})).body as {
    files: { path: string; here: boolean; stored: boolean; uses: { by: string }[] }[];
  };
  assert.deepEqual(
    Object.fromEntries(listed.files.map(({ path: at, here, stored, uses }) => [at, [here, stored, uses.length]])),
    {
      'hosted-media/kept.webp': [true, true, 1],
      'hosted-media/exports/démo clip.webp': [true, true, 0],
      'hosted-media/gone.webp': [false, true, 0],
      'hosted-media/new.webp': [true, false, 0],
    },
  );

  const files = ['hosted-media/exports/démo clip.webp', 'hosted-media/gone.webp'];
  assert.equal((await call(kai, 'remove', { files })).status, 403);
  // Only its hosted files can be reached.
  assert.equal((await call(asker, 'remove', { files: ['meta.json'] })).status, 409);
  assert.equal((await call(asker, 'remove', { files: ['../demo/hosted-media/a.png'] })).status, 400);
  assert.equal((await call(asker, 'remove', { files })).status, 200);
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(root, FOLDER, 'media.json'), 'utf8')).files), [
    'kept.webp',
  ]);
  assert.equal(fs.existsSync(path.join(root, FOLDER, 'exports')), false, 'an empty folder goes too');
  assert.equal(fs.existsSync(path.join(root, FOLDER, 'new.webp')), true);
});
