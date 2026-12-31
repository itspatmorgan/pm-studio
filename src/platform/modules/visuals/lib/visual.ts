import type { Adjust } from './adjust.ts';
import type { FormatId } from './formats';

// What a view says about itself as a visual's version, exported beside its default export:
//   export const visual = defineVisual({ format: 'card', type: 'project-card' });
// A file declares its own facts, as a view declares /** @lofi */: a card, an export, the visual's page and an agent read
// them here. A view without `visual` is an ordinary view, not a visual. The visual itself is the folder its versions are
// in (src/prototypes/<person>/<prototype>/<visual>/v01.tsx…), named by the folder's name, like any folder in a prototype.
export type VisualMeta = {
  /** The format it's composed at first: where cards, thumbnails and a link to it draw it. */
  format: FormatId;
  /** Other formats the same idea ships at, such as an article cover's social post: each one its visual type uses. The view draws
   *  whichever useFormat(visual) returns, so one version covers every size and the versions stay one story. */
  alsoAt?: FormatId[];
  /** The visual type (visualTypes.ts), when it's one of the kinds this studio makes again and again: it sets the formats it may
   *  take, and has a skill that makes it. Left out for anything else, which may take any format. A visual's versions all say the same. */
  type?: string;
  /** Why this version was made, in a sentence: what changed from the one before, and what for. */
  note?: string;
  /** Makes this the visual's current version though a newer one exists. Without it, the newest is. */
  current?: true;
  /** Where this version is in use, such as 'example.com/work': it's the one people see now.
   *  At most one version of a visual is live. It moves to another only when that one is put to use (the use-visuals
   *  skill), so the current version and what ships can differ while a new one is explored. */
  live?: string;
  /** For a still of a moving visual (a poster, reduced motion): the moment that tells the story on its own, in seconds. */
  still?: number;
  /** What someone can set by hand on the visual's page, by name: numbers and choices its drawing reads with useAdjust. */
  adjust?: Adjust;
};

export function defineVisual<const Meta extends VisualMeta>(
  meta: Meta,
): VisualMeta & Pick<Meta, 'adjust' & keyof Meta> {
  return meta;
}

// React keeps a file in place through an edit only when its exports are all components. Nothing reads `visual` from a
// loaded version (the server reads the file), so an edit to one needn't load the version again.
if (import.meta.hot) Object.assign(window, { __getReactRefreshIgnoredExports: () => ['visual'] });
