import type { ModuleCheck } from '#studio/module';
import { megabytes, strays } from './node/room.ts';

// A warning, not a failure: what's left here is on one computer only, and shouldn't stop anyone's build.
const check: ModuleCheck = ({ root }) => {
  let left: ReturnType<typeof strays> = [];
  try {
    left = strays(root);
  } catch {
    return []; // Not a Git checkout, such as a downloaded copy.
  }
  for (const { where, bytes } of left)
    console.warn(
      `[cutting-room] Warning: ${where} holds ${megabytes(bytes)} that isn't in Git or hosted media. If it's an experiment, move it out: pnpm cutting-room <project> "<what it is>" --from ${where}`,
    );
  return [];
};
export default check;
