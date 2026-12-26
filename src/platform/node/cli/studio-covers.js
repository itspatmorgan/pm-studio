// pnpm studio covers --keys: prints the key of every picture the studio's cards want now, one a line, for a module that
// keeps pictures and deletes the ones nothing wants (its cleanup), without importing the manifest build.
//
// pnpm studio covers --missing: prints how many pictures the cards want that aren't here, after fetching any a module keeps.
//
// pnpm studio covers [--all] [--url <studio>]: takes the cover pictures index cards show (src/platform/node/lib/cover-pictures.ts),
// and the pictures shared links show (src/platform/core/share.ts), that this studio doesn't have yet, after fetching any
// a module keeps for everyone (ModuleBuild.covers), and keeps every picture they want with that module, so ones taken while it
// couldn't (no access yet) reach everyone too. They're also kept as they're taken, so stopping it loses little. --all takes every one again, such as after a change to a shared component
// a key doesn't follow. Run it against a running studio: pnpm dev, or pnpm build && pnpm preview
// (--url http://localhost:4173/).
//
// --into <build> [--last <published studio>] [--within <seconds>]: puts the pictures into a build already made, so it goes
// out with them. A card left without one, because time ran out or none could be taken, shows the last one the published
// studio did. A view whose page shows an error stays live. It puts in what it has before it fails, so a deploy can go on.
//
// --deploy, with any of them: what the published site's cards want, which leaves out what's archived.
import { buildManifest } from '../build/build-manifest.js';
import { writeLinkPages } from '../build/vite-social-metadata-plugin.js';
import fs from 'node:fs';
import path from 'node:path';
import {
  COVERS_DIR,
  captureCovers,
  fetchCovers,
  keepAsTaken,
  lastCovers,
  missingPictures,
  pictureNames,
  publishCovers,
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
  let take = coverRequests;
  if (!all) {
    await fetchCovers(coverRequests, out);
    take = coverRequests.filter(r => missingPictures([r]).length);
  }
  const into = option('into');
  const last = option('last');
  const problems = [];
  let failed = [];
  if (take.length) {
    console.log(`covers: taking ${take.length} of ${coverRequests.length}…`);
    const keep = keepAsTaken(out);
    try {
      const answer = await fetch(new URL('prototypes/manifest.json', url)).catch(() => null);
      if (!answer?.ok) throw new Error(`No studio answered at ${url}. Start one with pnpm dev, or pass --url.`);
      const within = option('within') ? Number(option('within')) * 1000 : undefined;
      ({ failed } = await captureCovers(url, take, out, { taken: keep.add, within }));
    } catch (error) {
      if (!into) throw error;
      problems.push(error.message);
    } finally {
      await keep.done();
    }
  }
  if (!(await saveCovers(here(), out)) && into)
    problems.push("the pictures couldn't be kept, so the next deploy takes them again.");
  if (into) {
    const tried = new Set(failed);
    const waiting = coverRequests.filter(r => !tried.has(r));
    const shown = last ? await lastCovers(waiting, last, out) : {};
    if (Object.keys(shown).length) console.log(`covers: ${Object.keys(shown).length} cards show their last picture.`);
    publishCovers(path.resolve(into), { ...shown, ...readyCovers(coverRequests) });
    writeLinkPages(path.resolve(into));
  }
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
  if (problems.length) throw new Error(problems.join(' '));
} catch (error) {
  console.error(`covers: ${error.message}`);
  process.exitCode = 1;
}
