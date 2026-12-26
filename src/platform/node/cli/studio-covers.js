// pnpm studio covers --keys: prints the key of every picture the studio's cards want now, one a line, for a module that
// keeps pictures and deletes the ones nothing wants (its cleanup), without importing the manifest build.
//
// pnpm studio covers --missing: prints how many pictures the cards want that aren't here, after fetching any a module keeps.
//
// pnpm studio covers --keep: takes none, and keeps the ones here with the modules that keep them for everyone. It fails
// when they can't, so a deploy that would take every picture again next time says so.
//
// pnpm studio covers [--all] [--url <studio>]: takes the cover pictures index cards show (src/platform/node/lib/cover-pictures.ts),
// and the pictures shared links show (src/platform/core/share.ts), that this studio doesn't have yet, after fetching any
// a module keeps for everyone (ModuleBuild.covers), and keeps every picture they want with that module, so ones taken while it
// couldn't (no access yet) reach everyone too. They're also kept as they're taken, so stopping it loses little. --all takes every one again, such as after a change to a shared component
// a key doesn't follow. Run it against a running studio: pnpm dev, or pnpm build && pnpm preview
// (--url http://localhost:4173/).
//
// --deploy, with any of them: what the published site's cards want, which leaves out what's archived.
import { buildManifest } from '../build/build-manifest.js';
import fs from 'node:fs';
import path from 'node:path';
import {
  COVERS_DIR,
  captureCovers,
  fetchCovers,
  keepAsTaken,
  missingPictures,
  pictureNames,
  readyCovers,
  readyShares,
  saveCovers,
} from '../lib/cover-pictures.ts';

const args = process.argv.slice(3);
const option = name => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const all = args.includes('--all');
const deploy = args.includes('--deploy');
const url = option('url') ?? 'http://localhost:5173/';
const out = { log: message => console.log(message), warn: message => console.warn(message) };

try {
  const { coverRequests } = buildManifest({ write: false, quiet: true, deploy });
  if (args.includes('--keys')) {
    for (const key of new Set(coverRequests.map(r => r.key))) console.log(key);
    process.exit(0);
  }
  if (args.includes('--missing')) {
    await fetchCovers(coverRequests, { log() {}, warn: out.warn });
    console.log(coverRequests.filter(r => missingPictures([r]).length).length);
    process.exit(0);
  }
  const here = () =>
    [...new Set(coverRequests.flatMap(pictureNames))].filter(name => fs.existsSync(path.join(COVERS_DIR, name)));
  if (args.includes('--keep')) {
    const names = here();
    if (!(await saveCovers(names, out)))
      throw new Error('some pictures are only here, so the next build takes them again.');
    console.log(`covers: ${names.length} pictures are kept for everyone.`);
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
    const keep = keepAsTaken(out);
    try {
      await captureCovers(url, take, out, { taken: keep.add });
    } finally {
      await keep.done();
    }
  }
  await saveCovers(here(), out);
  const cards = coverRequests.filter(r => !r.kind).length;
  const ready = Object.keys(readyCovers(coverRequests)).length;
  console.log(
    `covers: ${ready} of ${cards} cards have a picture${ready < cards ? '; the rest draw their pages' : ''}.`,
  );
  const links = coverRequests.length - cards;
  const shared = Object.keys(readyShares(coverRequests)).length;
  if (links)
    console.log(
      `covers: ${shared} of ${links} shared links have their own picture${shared < links ? "; the rest show the studio's" : ''}.`,
    );
  buildManifest({ quiet: true, deploy });
} catch (error) {
  console.error(`covers: ${error.message}`);
  process.exitCode = 1;
}
