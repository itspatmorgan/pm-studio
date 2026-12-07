// `pnpm media setup`: the one-time step, done by whoever turns Media on. It reads config.json, creates the bucket if it's
// missing, deploys the gateway with a Wrangler configuration written from config.json (so the module ships no studio's
// own names), and records the gateway's address in config.json. Wrangler signs in to Cloudflare the first time.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CONFIG_FILE, type Config } from './media.ts';

const WORKER = fileURLToPath(new URL('../gateway/worker.js', import.meta.url));

function wrangler(args: string[], capture = false) {
  return execFileSync('pnpm', ['exec', 'wrangler', ...args], {
    encoding: 'utf8',
    stdio: capture ? ['inherit', 'pipe', 'pipe'] : 'inherit',
  });
}

export async function setup(config: Config) {
  try {
    wrangler(['r2', 'bucket', 'info', config.bucket], true);
    console.log(`media: bucket ${config.bucket} is there.`);
  } catch {
    wrangler(['r2', 'bucket', 'create', config.bucket]);
  }

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-media-'));
  const file = path.join(dir, 'wrangler.json');
  fs.writeFileSync(
    file,
    JSON.stringify({
      name: config.worker,
      main: WORKER,
      compatibility_date: '2026-12-01',
      workers_dev: true,
      r2_buckets: [{ binding: 'MEDIA', bucket_name: config.bucket }],
      vars: { REPO: config.repo, VISIBILITY: config.visibility, BRANCH: config.branch },
    }),
  );
  let output: string;
  try {
    output = wrangler(['deploy', '--config', file], true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  process.stdout.write(output);
  const gateway = output.match(/https:\/\/[\w.-]+\.workers\.dev/)?.[0];
  if (!gateway) throw new Error('Deployed, but Wrangler printed no workers.dev address: set "gateway" in config.json by hand.');
  if (gateway !== config.gateway) {
    fs.writeFileSync(CONFIG_FILE, `${JSON.stringify({ ...config, gateway }, null, 2)}\n`);
    console.log(`media: gateway ${gateway} recorded in ${path.relative(process.cwd(), CONFIG_FILE)}.`);
  }
}
