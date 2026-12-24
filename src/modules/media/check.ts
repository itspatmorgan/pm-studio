import type { ModuleCheck } from '#studio/module';
import path from 'node:path';
import { configProblems, hostedFolders, readConfig, readManifest, status } from './node/media.ts';

// The settings must be whole, and a hosted file the manifest doesn't match would be missing from every other clone and
// from the build.
const check: ModuleCheck = async ({ root }) => {
  const config = readConfig();
  const problems = configProblems(config);
  if (!config.gateway && hostedFolders(root).length)
    problems.push('There are hosted-media/ folders but no gateway yet: run pnpm media setup.');
  for (const row of await status(root))
    if (row.state === 'not uploaded' || row.state === 'changed here')
      problems.push(
        `${row.file} is ${row.state === 'not uploaded' ? 'not uploaded yet' : 'changed since it was uploaded'}: run pnpm media push.`,
      );
  for (const folder of hostedFolders(root))
    for (const [name, entry] of Object.entries(readManifest(folder).files))
      if (entry.from === 'shelf' && !entry.released)
        problems.push(`${path.relative(root, path.join(folder, name))} changed since it was released: run pnpm media release on it.`);
  return problems;
};

export default check;
