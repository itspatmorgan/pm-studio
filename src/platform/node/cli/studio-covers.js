// pnpm studio covers --keys: prints the key of every picture the studio's cards want now, one a line, for a module that
// keeps pictures and deletes the ones nothing wants (Media's cleanup), without importing the manifest build.
//
// pnpm studio covers [--all] [--url <studio>]: takes the cover pictures index cards show (src/platform/node/lib/covers.ts)
// that this studio doesn't have yet, after fetching any a module keeps for everyone (Media), and keeps every picture the
// cards want with that module, so ones taken while it couldn't (no access yet) reach everyone too. --all takes every one again,
// such as after a change to a shared component a key doesn't follow. Run it against a running studio: pnpm dev, or
// pnpm build && pnpm preview (--url http://localhost:4173/).
import { buildManifest } from '../build/build-manifest.js';
import fs from 'node:fs';
import path from 'node:path';
import { COVER_THEMES, coverPictureName } from '../../core/cover.ts';
import { COVERS_DIR, captureCovers, fetchCovers, missingPictures, readyCovers, saveCovers } from '../lib/covers.ts';

const args = process.argv.slice(3);
const option = name => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const all = args.includes('--all');
const url = option('url') ?? 'http://localhost:5173/';
const out = { log: message => console.log(message), warn: message => console.warn(message) };

try {
  const { coverRequests } = buildManifest({ write: false, quiet: true });
  if (args.includes('--keys')) {
    for (const key of new Set(coverRequests.map(r => r.key))) console.log(key);
    process.exit(0);
  }
  let take = coverRequests;
  if (!all) {
    await fetchCovers(coverRequests, out);
    take = coverRequests.filter(r => missingPictures([r]).length);
  }
  if (take.length) {
    const answer = await fetch(new URL('prototypes/manifest.json', url)).catch(() => null);
    if (!answer?.ok) throw new Error(`No studio answered at ${url}. Start one with pnpm dev, or pass --url.`);
    console.log(`covers: taking ${take.length} of ${coverRequests.length}…`);
    await captureCovers(url, take, out);
  }
  await saveCovers(
    [...new Set(coverRequests.flatMap(r => COVER_THEMES.map(theme => coverPictureName(r.key, theme))))].filter(name =>
      fs.existsSync(path.join(COVERS_DIR, name)),
    ),
    out,
  );
  const ready = Object.keys(readyCovers(coverRequests)).length;
  console.log(
    `covers: ${ready} of ${coverRequests.length} cards have a picture${ready < coverRequests.length ? '; the rest draw their pages' : ''}.`,
  );
  buildManifest({ quiet: true });
} catch (error) {
  console.error(`covers: ${error.message}`);
  process.exitCode = 1;
}
