// Runs a studio's published functions on its site: POST /__functions/<prototype ID>/<name>. A function runs here only if
// it says so (`published`), within its limits for each visitor and each day. What it saves goes to a database (D1, bound
// as FUNCTIONS), which only someone signed in to the studio's Cloudflare account can read: nothing here reads it back.
import { FunctionError, type StudioFunction } from '../lib/define.ts';
import { runFunction } from '../run.ts';

type Statement = {
  bind(...values: unknown[]): Statement;
  first<Row>(): Promise<Row | null>;
  run(): Promise<unknown>;
};
export type Database = { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown> };

export type Env = {
  FUNCTIONS?: Database;
  /** Which site this is, 'live' or 'preview', so what's sent from a preview stays apart. */
  FUNCTIONS_SITE?: string;
  [secret: string]: unknown;
};

/** Functions by prototype ID, then by name (node/published.ts lists them). */
export type Published = Record<string, Record<string, StudioFunction>>;

export const FUNCTIONS_PATH = '/__functions/';
const MAX_BODY = 64 * 1024;
const MAX_FILE = 256 * 1024;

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

async function readBody(request: Request): Promise<string | null> {
  if (Number(request.headers.get('Content-Length')) > MAX_BODY) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of (request.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.length;
    if (size > MAX_BODY) return null;
    chunks.push(chunk);
  }
  return new Blob(chunks as BlobPart[]).text();
}

export async function callPublished(request: Request, env: Env, published: Published): Promise<Response> {
  if (request.headers.get('Sec-Fetch-Site') !== 'same-origin') return answer(403, { error: 'Only this site can use this.' });
  if (request.method !== 'POST') return answer(405, { error: 'Call a function with POST.' });
  const [prototype = '', name = '', ...rest] = new URL(request.url).pathname.slice(FUNCTIONS_PATH.length).split('/');
  const functions = Object.hasOwn(published, prototype) ? published[prototype]! : {};
  const fn = !rest.length && Object.hasOwn(functions, name) ? functions[name]! : null;
  if (!fn?.published) return answer(404, { error: 'This only works in a local studio.' });

  try {
    const db = env.FUNCTIONS;
    if (!db) throw new Error('No database is bound as FUNCTIONS.');
    const raw = await readBody(request);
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
    const site = env.FUNCTIONS_SITE ?? 'preview';
    if (!(await count(db, `${site}/${prototype}/${name}`, request.headers.get('CF-Connecting-IP'), fn.published)))
      return answer(429, { error: 'That’s the most for one day. Try again tomorrow.' });

    const result = await runFunction(fn, {
      name,
      body,
      secret: key => (typeof env[key] === 'string' ? env[key] : undefined),
      write: async (file, content) => {
        if (typeof content !== 'string') throw new Error('A published function can only save text.');
        if (content.length > MAX_FILE) throw new Error(`${file} is too large to save.`);
        await db
          .prepare('INSERT OR REPLACE INTO saved (site, prototype, path, content, saved_at) VALUES (?, ?, ?, ?, ?)')
          .bind(site, prototype, file, content, Date.now())
          .run();
      },
      report: error => console.error(`functions: ${name}:`, error),
    });
    return answer(result.status, result.status < 500 ? result.body : FAILED);
  } catch (error) {
    console.error(`functions: ${name}:`, error);
    return answer(503, FAILED);
  }
}
