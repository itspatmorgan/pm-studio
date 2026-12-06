import type { ModuleCheck } from '#studio/module';
import { status } from './node/media.ts';

// A hosted file the manifest doesn't match would be missing from every other clone and from the build.
const check: ModuleCheck = async ({ root }) =>
  (await status(root))
    .filter(row => row.state === 'not uploaded' || row.state === 'changed here')
    .map(row => `${row.file} is ${row.state === 'not uploaded' ? 'not uploaded yet' : 'changed since it was uploaded'}: run pnpm media push.`);

export default check;
