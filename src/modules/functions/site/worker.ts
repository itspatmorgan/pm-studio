// Runs a studio's published functions on its site, for the ones that say so (`published`), within their limits:
//   POST /__functions/<prototype ID>/<name>            call one
//   GET  /__functions/<prototype ID>/pass              whose pass this is, and the calls it has left
//   GET  /__functions/<prototype ID>/shared/<folder>   the text files in a folder a function shares
//   GET  /__functions/<prototype ID>/shared/<file>     one file from it, such as a picture
// What functions save goes to a database (D1, bound as FUNCTIONS). Outside the folders they share, only someone signed in
// to the studio's Cloudflare account can read it.
import { FunctionError, type Published, type StudioFunction } from '../lib/define.ts';
import { PASS_HEADER } from '../lib/pass.ts';
import { runFunction } from '../run.ts';

type Statement = {
  bind(...values: unknown[]): Statement;
  first<Row>(): Promise<Row | null>;
  all<Row>(): Promise<{ results: Row[] }>;
  run(): Promise<unknown>;
};
export type Database = { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown> };

export type Env = {
  FUNCTIONS?: Database;
  /** Which site this is, 'live' or 'preview', so what's sent from a preview stays apart. */
  FUNCTIONS_SITE?: string;
  /** The most its functions may spend in a month (UTC), altogether. None is nothing. */
  FUNCTIONS_MONTHLY_CENTS?: string;
  [secret: string]: unknown;
};

/** Functions by prototype ID, then by name (node/published.ts lists them). */
export type Functions = Record<string, Record<string, StudioFunction>>;

export const FUNCTIONS_PATH = '/__functions/';
const MAX_BODY = 64 * 1024;
/** Room for a few pictures sent inline, for someone with a pass. */
const MAX_PASS_BODY = 8 * 1024 * 1024;
/** Under what one row of the database holds. */
const MAX_FILE = 1_900_000;
const TYPES: Record<string, string> = { jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png' };

const answer = (status: number, body: object) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const FAILED = { error: 'That didn’t work. Try again in a moment.' };

/** A visitor's address, or for IPv6 the network it's in, since one person has a whole network of those. */
export function visitorOf(address: string | null): string {
  if (!address?.includes(':')) return address ?? 'unknown';
  const [start = '', end] = address.toLowerCase().split('::');
  const before = start.split(':').filter(Boolean);
  const after = end?.split(':').filter(Boolean) ?? [];
  const groups = [...before, ...Array(Math.max(0, 8 - before.length - after.length)).fill('0'), ...after];
  return groups.slice(0, 4).map(group => group.replace(/^0+(?=.)/, '')).join(':');
}

async function hash(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

/** Takes one call from today's allowance, or says there's none left. Addresses are never kept: a visitor is a hash made
 *  with a salt that's deleted the next day, along with the counts. */
async function count(db: Database, name: string, address: string | null, limits: { perVisitor: number; perDay: number }) {
  const day = new Date().toISOString().slice(0, 10);
  await db.batch([
    db.prepare('DELETE FROM salts WHERE day < ?').bind(day),
    db.prepare('DELETE FROM calls WHERE day < ?').bind(day),
    db.prepare('INSERT OR IGNORE INTO salts (day, salt) VALUES (?, ?)').bind(day, crypto.randomUUID()),
  ]);
  const { salt } = (await db.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first<{ salt: string }>())!;
  const visitor = await hash(`${salt} ${visitorOf(address)}`);
  // Counted and checked in one step, so calls sent at once can't slip past. A full count returns no row.
  const take = (who: string, most: number) =>
    db
      .prepare(
        `INSERT INTO calls (day, function, visitor, count) VALUES (?, ?, ?, 1)
         ON CONFLICT DO UPDATE SET count = count + 1 WHERE count < ? RETURNING count`,
      )
      .bind(day, name, who, most)
      .first();
  // The visitor's own first, so someone over their limit can't use up everyone's.
  return Boolean(await take(visitor, limits.perVisitor)) && Boolean(await take('', limits.perDay));
}

async function readBody(request: Request, most: number): Promise<string | null> {
  if (Number(request.headers.get('Content-Length')) > most) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of (request.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.length;
    if (size > most) return null;
    chunks.push(chunk);
  }
  return new Blob(chunks as BlobPart[]).text();
}

type Pass = { token: string; name: string; uses: number };

async function passOf(db: Database, request: Request, prototype: string): Promise<Pass | null> {
  const token = request.headers.get(PASS_HEADER);
  if (!token) return null;
  return db
    .prepare('SELECT token, name, uses FROM passes WHERE token = ? AND prototype = ? AND is_off = 0')
    .bind(token, prototype)
    .first<Pass>();
}

const perPass = (published: Published) => ('perPass' in published ? published.perPass : 0);

/** Takes one of a pass's calls to a function, or says there are none left. In one step, as `count` is. */
const takeCall = async (db: Database, pass: Pass, name: string, most: number) =>
  Boolean(
    await db
      .prepare(
        `INSERT INTO pass_calls (token, function, count) SELECT ?1, ?2, 1 WHERE ?3 > 0
         ON CONFLICT DO UPDATE SET count = count + 1 WHERE count < ?3 RETURNING count`,
      )
      .bind(pass.token, name, most)
      .first(),
  );
const giveBack = (db: Database, pass: Pass, name: string) =>
  db.prepare('UPDATE pass_calls SET count = count - 1 WHERE token = ? AND function = ? AND count > 0').bind(pass.token, name).run();

/** Notes money about to be spent, if that keeps the month within its cap. */
async function spend(db: Database, site: string, cents: number, cap: number) {
  const taken = await db
    .prepare(
      `INSERT INTO spending (site, month, cents) SELECT ?1, ?2, ?3 WHERE ?3 <= ?4
       ON CONFLICT DO UPDATE SET cents = cents + ?3 WHERE cents + ?3 <= ?4 RETURNING cents`,
    )
    .bind(site, new Date().toISOString().slice(0, 7), cents, cap)
    .first();
  if (!taken) throw new FunctionError('That’s all for this month.', 429);
}

/** The calls a pass has left, by function. */
async function passLeft(db: Database, pass: Pass, functions: Record<string, StudioFunction>) {
  const { results } = await db
    .prepare('SELECT function, count FROM pass_calls WHERE token = ?')
    .bind(pass.token)
    .all<{ function: string; count: number }>();
  const used = Object.fromEntries(results.map(row => [row.function, row.count]));
  return Object.fromEntries(
    Object.entries(functions).flatMap(([name, { published }]) =>
      published && 'perPass' in published ? [[name, Math.max(0, pass.uses * published.perPass - (used[name] ?? 0))]] : [],
    ),
  );
}

async function readShared(db: Database, site: string, prototype: string, functions: Record<string, StudioFunction>, path: string) {
  const shared = Object.values(functions).flatMap(({ published }) => (published ? published.shares : []));
  if (shared.includes(path)) {
    const { results } = await db
      .prepare(
        `SELECT path, content FROM saved WHERE site = ? AND prototype = ? AND substr(path, 1, ?) = ? AND typeof(content) = 'text'
         ORDER BY saved_at DESC LIMIT 500`,
      )
      .bind(site, prototype, path.length + 1, `${path}/`)
      .all<{ path: string; content: string }>();
    return answer(200, { files: results });
  }
  const type = TYPES[path.split('.').pop()!];
  if (!type || !shared.some(folder => path.startsWith(`${folder}/`))) return answer(404, { error: 'There’s nothing here.' });
  const row = await db
    .prepare('SELECT content FROM saved WHERE site = ? AND prototype = ? AND path = ?')
    .bind(site, prototype, path)
    .first<{ content: ArrayBuffer | number[] | string }>();
  if (!row || typeof row.content === 'string') return answer(404, { error: 'There’s nothing here.' });
  // D1 hands bytes back as a list of numbers.
  return new Response(new Uint8Array(row.content), {
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' },
  });
}

export async function callPublished(request: Request, env: Env, published: Functions): Promise<Response> {
  if (request.headers.get('Sec-Fetch-Site') !== 'same-origin') return answer(403, { error: 'Only this site can use this.' });
  const [prototype = '', name = '', ...rest] = new URL(request.url).pathname.slice(FUNCTIONS_PATH.length).split('/');
  const functions = Object.hasOwn(published, prototype) ? published[prototype]! : {};
  const site = env.FUNCTIONS_SITE ?? 'preview';

  try {
    const db = env.FUNCTIONS;
    if (!db) throw new Error('No database is bound as FUNCTIONS.');
    if (request.method === 'GET') {
      if (name === 'shared') return await readShared(db, site, prototype, functions, rest.join('/'));
      if (name !== 'pass' || rest.length) return answer(404, { error: 'There’s nothing here.' });
      const pass = await passOf(db, request, prototype);
      return answer(200, { pass: pass && { name: pass.name, left: await passLeft(db, pass, functions) } });
    }
    if (request.method !== 'POST') return answer(405, { error: 'Call a function with POST.' });
    const fn = !rest.length && Object.hasOwn(functions, name) ? functions[name]! : null;
    if (!fn?.published) return answer(404, { error: 'This only works in a local studio.' });

    const needsPass = 'perPass' in fn.published;
    const pass = needsPass ? await passOf(db, request, prototype) : null;
    if (needsPass && !pass) return answer(403, { error: 'This needs an invite.' });

    const raw = await readBody(request, pass ? MAX_PASS_BODY : MAX_BODY);
    if (raw === null) return answer(413, { error: 'That’s too large to send.' });
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return answer(400, { error: 'Send JSON.' });
    }
    // Checked before it's counted, so a mistake doesn't use up an allowance.
    try {
      fn.input(body);
    } catch (error) {
      if (error instanceof FunctionError) return answer(error.status, { error: error.message });
      throw error;
    }
    if (pass) {
      if (!(await takeCall(db, pass, name, pass.uses * perPass(fn.published))))
        return answer(429, { error: 'This invite has been used up.' });
    } else if ('perDay' in fn.published) {
      if (!(await count(db, `${site}/${prototype}/${name}`, request.headers.get('CF-Connecting-IP'), fn.published)))
        return answer(429, { error: 'That’s the most for one day. Try again tomorrow.' });
    }

    const result = await runFunction(fn, {
      name,
      body,
      secret: key => (typeof env[key] === 'string' ? env[key] : undefined),
      spend: cents => spend(db, site, cents, Number(env.FUNCTIONS_MONTHLY_CENTS) || 0),
      write: async (file, content) => {
        if (content.length > MAX_FILE) throw new Error(`${file} is too large to save.`);
        const kept = await db
          .prepare(
            `INSERT INTO saved (site, prototype, path, content, saved_at, saved_by) VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT DO UPDATE SET content = excluded.content, saved_at = excluded.saved_at
             WHERE saved_by = excluded.saved_by RETURNING path`,
          )
          .bind(site, prototype, file, content, Date.now(), pass?.token ?? '')
          .first();
        if (!kept) throw new Error(`${file} was saved by someone else.`);
      },
      report: error => console.error(`functions: ${name}:`, error),
    });
    if (pass && result.status !== 200) await giveBack(db, pass, name);
    return answer(result.status, result.status < 500 ? result.body : FAILED);
  } catch (error) {
    console.error(`functions: ${name}:`, error);
    return answer(503, FAILED);
  }
}
