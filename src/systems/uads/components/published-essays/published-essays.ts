import { usePublishedEssays as useList } from '@itspatmorgan/personal/essays/published';
import type { Essay } from '../essay-timeline';

// itspatmorgan.com's essays, for a page in the studio: what the site publishes, drawn first from the copy seen last. A site has its own
// essays and doesn't use this.

/** The site's essays, newest first. Hand them to `EssaysProvider`. */
export const usePublishedEssays = () => useList() as Essay[];
