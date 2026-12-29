import type { ModuleCheck } from '#studio/module';
import { megabytes, playedFromGit, strays } from './node/room.ts';

const check: ModuleCheck = ({ root }) => {
  try {
    // A warning, not a failure: what's left here is on one computer only, and shouldn't stop anyone's build.
    for (const { where, bytes } of strays(root))
      console.warn(
        `[cutting-room] Warning: ${where} holds ${megabytes(bytes)} that isn't in Git or hosted media. If it's an experiment, move it out: pnpm cutting-room <project> "<what it is>" --from ${where}`,
      );
    // A failure, since Git keeps every version of a file for good.
    return playedFromGit(root).map(
      file =>
        `${file}: video and sound stay out of Git, whatever their size. Move it to a hosted-media/ folder beside what uses it and run pnpm media push <file>. If that can't reach Media, stop and say so; don't make the file smaller to fit in Git.`,
    );
  } catch {
    return []; // Not a Git checkout, such as a downloaded copy.
  }
};
export default check;
