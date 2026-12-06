// pnpm media            lists hosted files and whether each is uploaded, missing here, or changed here
// pnpm media push       uploads hosted files the manifests don't have yet (what the dev server does on its own)
// pnpm media pull       downloads hosted files missing here (what the dev server and the build do on their own)
// pnpm media access     what this machine's GitHub access allows at the gateway
// pnpm media setup      creates the bucket and deploys the gateway from config.json, then records the gateway's address
import { authorization, configProblems, gatewayOf, pull, push, readConfig, status } from './media.ts';
import { setup } from './setup.ts';

const root = process.cwd();
const [command = 'list'] = process.argv.slice(2);

try {
  const config = readConfig();
  const problems = configProblems(config);
  if (problems.length) throw new Error(problems.join(' '));
  if (command === 'setup') await setup(config);
  else if (command === 'push') console.log(`media: ${await push(root, { gateway: gatewayOf(config) })} uploaded.`);
  else if (command === 'pull') console.log(`media: ${await pull(root, { gateway: gatewayOf(config) })} pulled.`);
  else if (command === 'access') {
    const gateway = gatewayOf(config);
    const res = await fetch(`${gateway}/access`, { headers: await authorization(gateway) });
    console.log(`media: ${gateway}`, await res.json());
  } else if (command === 'list') {
    const rows = await status(root);
    if (!rows.length) console.log('media: no hosted files. Put files in a folder named hosted-media/ to host them.');
    for (const row of rows) console.log(`${row.state.padEnd(13)} ${(row.size / 1024 / 1024).toFixed(1).padStart(7)} MB  ${row.file}`);
  } else {
    console.error('Usage: pnpm media [list|push|pull|access|setup]');
    process.exitCode = 1;
  }
} catch (e) {
  console.error(`media: ${(e as Error).message}`);
  process.exitCode = 1;
}
