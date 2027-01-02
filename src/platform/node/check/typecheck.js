// Checks types with TypeScript's native compiler, about ten times faster than the JavaScript one. That one stays as
// `typescript`, for the code here that reads source through its API.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { unavailablePrototypeRoots } from '../lib/system-lifecycle.js';

const root = process.cwd();
const tsc = path.join(root, 'node_modules/typescript-native/bin/tsc');
// The app; Node-run tooling (nodenext resolution), its TypeScript and its JavaScript; and tests, under the app's settings
// plus Node types. The app's config excludes src/**/*.test.ts: its types are Vite's, so node:test and node:assert do not
// resolve there.
const projects = [await appProject(), 'tsconfig.node.json', 'tsconfig.tools.json', 'tsconfig.test.json'];
const codes = await Promise.all(
  projects.map(
    project =>
      new Promise((resolve, reject) => {
        // What the last run found is kept (tsBuildInfoFile, in node_modules), so this one checks what a change reaches.
        spawn(process.execPath, [tsc, '-p', project, '--incremental'], { stdio: 'inherit' })
          .on('error', reject)
          .on('close', resolve);
      }),
  ),
);
if (codes.some(code => code !== 0)) process.exitCode = 1;

// Retained prototypes with deleted systems are source for a rebuild, not runnable application entries, so while there
// are any the app is checked through a config that leaves them out.
async function appProject() {
  const config = path.join(root, 'tsconfig.app.json');
  const unavailable = unavailablePrototypeRoots(root);
  if (!unavailable.length) return config;
  const { default: ts } = await import('typescript');
  const { exclude = [] } = ts.readConfigFile(config, ts.sys.readFile).config;
  const without = path.join(root, 'node_modules/.tmp/tsconfig.available.json');
  fs.mkdirSync(path.dirname(without), { recursive: true });
  fs.writeFileSync(
    without,
    JSON.stringify({ extends: config, exclude: [...exclude.map(item => path.join(root, item)), ...unavailable] }),
  );
  return without;
}
