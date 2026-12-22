// What a local studio does on the live site's database (lib/manage.ts), with this machine's Cloudflare sign-in. Nothing on
// the site itself can do any of it.
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const FOLDER = /^[a-z0-9_][a-z0-9_-]*(\/[a-z0-9_][a-z0-9_-]*)*$/i;
const FILE = /^[a-z0-9_][a-z0-9_-]*(\/[a-z0-9_][a-z0-9_-]*)*\/[a-z0-9_][a-z0-9_.-]*$/i;
const ID = /^[a-z0-9]{16}$/;
const TOKEN = /^[a-zA-Z0-9_-]{22}$/;

/** Text in a query. Wrangler takes no parameters, so this is the only way in, and everything else is checked first. */
export const quote = (text: string) => `'${text.replace(/\p{Cc}/gu, ' ').replaceAll("'", "''")}'`;

type Row = Record<string, string | number>;
type Query = { sql: string; answer(results: Row[][]): object };

/** The queries for one request, or null if it isn't one. */
export function liveQuery(studioId: string, action: string, folder: string, body: Record<string, unknown>): Query | null {
  if (!ID.test(studioId)) return null;
  const of = `prototype = '${studioId}'`;
  const done = () => ({});
  if (action === 'saved' && FOLDER.test(folder))
    return {
      sql: `SELECT path, content FROM saved WHERE site = 'live' AND ${of} AND substr(path, 1, ${folder.length + 1}) = '${folder}/' AND typeof(content) = 'text' ORDER BY saved_at DESC LIMIT 500`,
      answer: ([files]) => ({ files }),
    };
  if (folder) return null;
  if (action === 'passes')
    return {
      sql: `SELECT token, name, uses, is_off, made_at FROM passes WHERE ${of} ORDER BY made_at DESC; SELECT token, function, count FROM pass_calls WHERE token IN (SELECT token FROM passes WHERE ${of}); SELECT cents FROM spending WHERE site = 'live' AND month = strftime('%Y-%m', 'now')`,
      answer: ([passes = [], calls = [], spent = []]) => ({
        cents: spent[0]?.cents ?? 0,
        passes: passes.map(pass => ({
          token: pass.token,
          name: pass.name,
          uses: pass.uses,
          isOff: pass.is_off === 1,
          madeAt: pass.made_at,
          calls: Object.fromEntries(calls.filter(call => call.token === pass.token).map(call => [call.function, call.count])),
        })),
      }),
    };
  if (action === 'remove') {
    const files = Array.isArray(body.files) ? body.files : [];
    if (!files.length || !files.every(file => typeof file === 'string' && FILE.test(file))) return null;
    return { sql: `DELETE FROM saved WHERE site = 'live' AND ${of} AND path IN (${files.map(quote).join(', ')})`, answer: done };
  }
  if (action === 'make-pass') {
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
    const uses = Number(body.uses);
    if (!name || !Number.isInteger(uses) || uses < 1 || uses > 100) return null;
    const token = randomBytes(16).toString('base64url');
    return {
      sql: `INSERT INTO passes (token, prototype, name, uses, made_at) VALUES ('${token}', '${studioId}', ${quote(name)}, ${uses}, ${Date.now()})`,
      answer: () => ({ token }),
    };
  }
  if (action === 'switch-pass' && typeof body.token === 'string' && TOKEN.test(body.token))
    return { sql: `UPDATE passes SET is_off = ${body.isOff ? 1 : 0} WHERE ${of} AND token = '${body.token}'`, answer: done };
  return null;
}

/** The live site's address, from the first route in wrangler.jsonc. */
const siteOf = (root: string) =>
  `https://${/"pattern":\s*"([^"/*]+)"/.exec(fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8'))?.[1] ?? ''}`;

export async function askLive(root: string, query: Query): Promise<object> {
  const { stdout } = await promisify(execFile)(
    'pnpm',
    ['exec', 'wrangler', 'd1', 'execute', 'FUNCTIONS', '--remote', '--yes', '--json', '--command', query.sql],
    { cwd: root, maxBuffer: 64 * 1024 * 1024, timeout: 30_000 },
  );
  const answers = JSON.parse(stdout.slice(stdout.indexOf('['))) as { results: Row[] }[];
  return { site: siteOf(root), ...query.answer(answers.map(each => each.results)) };
}
