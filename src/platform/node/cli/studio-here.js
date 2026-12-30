// pnpm studio here: what the person has open and selected in this studio, as JSON (src/platform/context/pointing.md).
// With --click, it has them click what they mean first.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runningStudios } from '../lib/running.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const stop = message => {
  console.error(message);
  process.exit(1);
};

const studios = runningStudios(ROOT);
if (!studios.length)
  stop(
    'No studio is running from this folder on this computer, so what the person sees can’t be read. Ask them for a link.',
  );
const read = (url, wait = 5000) =>
  fetch(url, { signal: AbortSignal.timeout(wait) })
    .then(reply => (reply.ok ? reply.json() : null))
    .catch(() => null);
const answers = await Promise.all(
  studios.map(async url => ({ url, ...((await read(`${url}/__studio/here`)) ?? { here: null }) })),
);
let latest = answers.filter(({ here }) => here).sort((a, b) => b.visible - a.visible || b.used - a.used)[0];
if (!latest)
  stop('The studio is running, but no page of it is open in a browser. Ask the person to open what they mean.');
if (process.argv.includes('--click')) {
  latest = await read(`${latest.url}/__studio/here?click`, 70_000);
  if (!latest?.here.pointedAt) stop('They didn’t click anything. Ask them in the conversation.');
}
const minutes = Math.round((Date.now() - latest.used) / 60000);
console.log(JSON.stringify({ ...latest.here, lastUsed: minutes < 1 ? 'just now' : `${minutes} min ago` }, null, 2));
