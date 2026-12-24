// pnpm media            lists hosted files and whether each is uploaded, missing here, or changed here
// pnpm media push       uploads hosted files the manifests don't have yet (what the dev server does on its own)
// pnpm media pull       downloads hosted files missing here (what the dev server and the build do on their own), except
//                       streamed ones; --all downloads those too
// pnpm media access     what this machine's GitHub access allows at the gateway
// pnpm media prune      what's in the bucket, what's still used, and what nothing reaches any more; --apply deletes that
//                       (the weekly cleanup workflow does), Admins only
// pnpm media purge <file> --yes   deletes one hosted file everywhere now, for something shared by mistake; Admins only
// pnpm media release <path>   copies the hosted files at or under a path to the public shelf and records each address
//                       in its media.json; needs this machine's Cloudflare sign-in
// pnpm media stream <path>    the published site plays these from the private bucket, so no build downloads or carries them;
//                       --off carries them again
// pnpm media setup      creates the bucket and deploys the gateway from config.json, then records the gateway's address
import { authorization, configProblems, gatewayOf, pull, push, readConfig, status } from './media.ts';
import { setup } from './setup.ts';
import { release } from './release.ts';
import { stream } from './stream.ts';
import { count, prune, purge } from './cleanup.ts';

const root = process.cwd();
const [command = 'list', ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter(arg => arg.startsWith('--')));
const [target] = rest.filter(arg => !arg.startsWith('--'));

try {
  const config = readConfig();
  const problems = configProblems(config);
  if (problems.length) throw new Error(problems.join(' '));
  if (command === 'setup') await setup(config);
  else if (command === 'push') console.log(`media: ${await push(root, { gateway: gatewayOf(config) })} uploaded.`);
  else if (command === 'pull') console.log(`media: ${await pull(root, { gateway: gatewayOf(config), all: flags.has('--all') })} pulled.`);
  else if (command === 'access') {
    const gateway = gatewayOf(config);
    const res = await fetch(`${gateway}/access`, { headers: await authorization(gateway) });
    console.log(`media: ${gateway}`, await res.json());
  } else if (command === 'prune') {
    const apply = flags.has('--apply');
    const report = await prune(root, { gateway: gatewayOf(config), repo: config.repo, keepDays: config.keepDays }, apply);
    console.log(`media: ${count(report.stored)} in the bucket.`);
    console.log(`  ${count(report.inUse)} in use by a branch, a commit from the last ${config.keepDays} days, or this copy`);
    console.log(`  ${count(report.recent)} unused, kept until ${config.keepDays} days old`);
    console.log(`  ${count(report.removable)} unused: ${apply ? 'deleted' : 'deleted by the next cleanup, or `pnpm media prune --apply`'}`);
    const { cached } = report;
    console.log(`media: ${count(cached.stored)} of cached pictures (captured covers).`);
    console.log(`  ${count(cached.inUse)} wanted by a card here`);
    console.log(`  ${count(cached.recent)} not wanted, kept until ${config.keepDays} days old`);
    console.log(`  ${count(cached.removable)} not wanted: ${apply ? 'deleted' : 'deleted by the next cleanup'}`);
  } else if (command === 'purge') {
    if (!target) throw new Error('Name the hosted file: pnpm media purge <file> --yes');
    const options = { gateway: gatewayOf(config), repo: config.repo, keepDays: config.keepDays };
    const { done } = await purge(root, target, options, flags.has('--yes'));
    if (done) console.log(`media: ${target} is deleted here, from its manifest and from the bucket. Commit the manifest.`);
    else {
      console.log(`media: this deletes ${target} everywhere now: here, from its manifest, and from the bucket. Older commits`);
      console.log('that list it will show it as missing. To go ahead: pnpm media purge <file> --yes');
    }
  } else if (command === 'release') {
    if (!target) throw new Error('Name a hosted file or a folder: pnpm media release <path>');
    const sent = await release(root, target, config.shelf);
    console.log(`media: ${sent} uploaded to the shelf. Commit the manifests.`);
  } else if (command === 'stream') {
    if (!target) throw new Error('Name a hosted file or a folder: pnpm media stream <path>');
    const on = !flags.has('--off');
    const changed = stream(root, target, on);
    for (const file of changed) console.log(`media: ${file} is ${on ? 'streamed' : 'carried by the site'}`);
    console.log(`media: ${changed.length} changed. Commit the manifests.`);
  } else if (command === 'list') {
    const rows = await status(root);
    if (!rows.length) console.log('media: no hosted files. Put files in a folder named hosted-media/ to host them.');
    for (const row of rows) console.log(`${row.state.padEnd(13)} ${(row.size / 1024 / 1024).toFixed(1).padStart(7)} MB  ${row.file}`);
  } else {
    console.error('Usage: pnpm media [list|push|pull [--all]|access|prune [--apply]|purge <file> --yes|release <path>|stream <path> [--off]|setup]');
    process.exitCode = 1;
  }
} catch (e) {
  console.error(`media: ${(e as Error).message}`);
  process.exitCode = 1;
}
