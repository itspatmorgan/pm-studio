// Cached pictures: files the studio can always draw again, such as captured covers (src/platform/node/lib/covers.ts),
// kept in the bucket under cache/ so each is drawn once for everyone. Unlike hosted files they have no manifest in Git:
// a picture's name is a fingerprint of what it was drawn from, so the studio knows which one it wants without one.
// Cleanup deletes the ones nothing current names (cleanup.ts).
import fs from 'node:fs';
import path from 'node:path';
import { authorization } from './media.ts';

type Out = { log(message: string): void; warn(message: string): void };
// How many pictures are fetched or sent at once.
const AT_ONCE = 6;

async function eachAtOnce<T>(items: T[], run: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, queue.length) }, async () => {
    while (queue.length) await run(queue.shift()!);
  }));
}

class Refused extends Error {}

/** Fetches the named pictures the bucket has into `dir`, and says how many came. */
export async function fetchCached(gateway: string, names: string[], dir: string, out: Out): Promise<number> {
  const auth = await authorization(gateway);
  let fetched = 0;
  try {
    await eachAtOnce(names, async name => {
      const res = await fetch(`${gateway}/cache/${name}`, { headers: auth });
      if (res.status === 404) return;
      if (res.status === 401 || res.status === 403) throw new Refused(`no access to the media bucket (${res.status})`);
      if (!res.ok) throw new Error(`fetching ${name} failed: ${res.status}`);
      const partial = path.join(dir, `.${name}`);
      fs.writeFileSync(partial, Buffer.from(await res.arrayBuffer()));
      fs.renameSync(partial, path.join(dir, name));
      fetched++;
    });
  } catch (error) {
    out.warn(`media: cached pictures not fetched, ${(error as Error).message}.`);
  }
  if (fetched) out.log(`media: fetched ${fetched} cached picture${fetched === 1 ? '' : 's'}`);
  return fetched;
}

/** Keeps the named pictures from `dir` in the bucket, sending only the ones it doesn't have. Needs push access to the
 * repository; without it, says so once. */
export async function saveCached(gateway: string, names: string[], dir: string, out: Out) {
  const auth = await authorization(gateway);
  let sent = 0;
  try {
    await eachAtOnce(names, async name => {
      const head = await fetch(`${gateway}/cache/${name}`, { method: 'HEAD', headers: auth });
      if (head.ok) return;
      const data = fs.readFileSync(path.join(dir, name));
      const res = await fetch(`${gateway}/cache/${name}`, {
        method: 'PUT',
        headers: { ...auth, 'content-length': String(data.length) },
        body: data,
      });
      if (res.status === 401 || res.status === 403) throw new Refused('saving them needs push access to the repository');
      if (!res.ok) throw new Error(`keeping ${name} failed: ${res.status} ${(await res.text()).trim()}`);
      sent++;
    });
  } catch (error) {
    out.warn(`media: cached pictures kept only here, ${(error as Error).message}.`);
  }
  if (sent) out.log(`media: kept ${sent} cached picture${sent === 1 ? '' : 's'} in the bucket`);
}
