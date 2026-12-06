import type { ModuleCheck } from '#studio/module';
import { configProblems, hostedFolders, readConfig, status } from './node/media.ts';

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
  return problems;
};

export default check;
