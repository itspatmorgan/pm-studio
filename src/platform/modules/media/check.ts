import { execFileSync } from 'node:child_process';
import path from 'node:path';
import type { ModuleCheck } from '#studio/module';
import { readConfig } from './node/config.ts';
import { draftsOf } from './node/drafts.ts';
import { hostedFolderOf, hostedFolders, status } from './node/media.ts';

// The settings must be whole, and a hosted file the manifest doesn't match would be missing from every other clone and
// from the build.
const check: ModuleCheck = async ({ root }) => {
  let config: ReturnType<typeof readConfig>;
  try {
    config = readConfig(root);
  } catch (e) {
    return [(e as Error).message];
  }
  const problems: string[] = [];
  if (!config?.gateway && hostedFolders(root).length)
    problems.push('There are hosted-media/ folders, and Media isn’t set up yet: run pnpm media setup.');
  const drafts = draftsOf(root);
  for (const row of await status(root)) {
    // Picking an earlier version makes it current, so everyone needs its video again.
    if ((row.state === 'only here' || row.state === 'elsewhere') && !drafts.has(path.join(root, row.file)))
      problems.push(
        `${row.file} is in use again, and only on ${row.state === 'only here' ? 'this computer: run pnpm media push' : 'the computer that made it: run pnpm media push there, or use another version'}.`,
      );
    if (row.state === 'not uploaded' || row.state === 'changed here')
      problems.push(
        `${row.file} is ${row.state === 'not uploaded' ? 'not uploaded yet' : 'changed since it was uploaded'}: run pnpm media push.`,
      );
  }
  for (const file of committed(root))
    problems.push(`${file} is also in Git, from before Media kept it: run git rm --cached "${file}".`);
  return problems;
};

// Hosted files Git holds too. The folder's .gitignore doesn't stop Git following a file it already had.
function committed(root: string): string[] {
  const folders = hostedFolders(root).map(folder => path.relative(root, folder));
  if (!folders.length) return [];
  try {
    const tracked = execFileSync('git', ['ls-files', '-z', '--', ...folders], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return tracked.split('\0').filter(file => file && hostedFolderOf(path.normalize(file)));
  } catch {
    return []; // Not a Git repository, such as a copy a test makes.
  }
}

export default check;
