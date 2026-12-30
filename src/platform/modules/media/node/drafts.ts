// Which hosted files only earlier work uses, as each module's build says (ModuleBuild.drafts), such as the videos of a
// visual's older versions. They stay on the computer that made them: listed in the manifest, and not in the bucket.
import type { ModuleBuild } from '#studio/module';
import { moduleBuilds } from '../../../node/lib/module-builds.js';

/** Absolute paths, worked out from what Git holds, so every clone gives the same answer whether or not it has the files. */
export const draftsOf = (root: string): Set<string> =>
  new Set((moduleBuilds() as [string, ModuleBuild][]).flatMap(([, build]) => build.drafts?.({ root }) ?? []));
