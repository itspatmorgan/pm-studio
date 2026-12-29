import type { ModuleCheck } from '#studio/module';
import { readShelf, unrecorded } from './node/release.ts';

const check: ModuleCheck = ({ root }) =>
  unrecorded(root, readShelf()).map(
    ({ shown }) => `${shown} is shown on the public site, and its address isn't written yet. Run pnpm shelf (it needs no sign-in) and commit media.json.`,
  );
export default check;
