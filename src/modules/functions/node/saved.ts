// Reads what the live site's functions saved, with this machine's Cloudflare sign-in. The site itself has no way to read
// it back, so what visitors send can't be reached from the web.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

export type SavedFile = { path: string; content: string };

const FOLDER = /^[a-z0-9_][a-z0-9_-]*(\/[a-z0-9_][a-z0-9_-]*)*$/i;
const ID = /^[a-z0-9]{16}$/;

/** The query for a prototype's folder, or null if either isn't one. Checked since it can't be sent with parameters. */
export const savedQuery = (studioId: string, folder: string) =>
  ID.test(studioId) && FOLDER.test(folder)
    ? `SELECT path, content FROM saved WHERE site = 'live' AND prototype = '${studioId}' AND substr(path, 1, ${folder.length + 1}) = '${folder}/' ORDER BY saved_at DESC LIMIT 500`
    : null;

export async function readSaved(root: string, query: string): Promise<SavedFile[]> {
  const { stdout } = await promisify(execFile)(
    'pnpm',
    ['exec', 'wrangler', 'd1', 'execute', 'FUNCTIONS', '--remote', '--json', '--command', query],
    { cwd: root, maxBuffer: 64 * 1024 * 1024, timeout: 30_000 },
  );
  return JSON.parse(stdout.slice(stdout.indexOf('[')))[0].results;
}
