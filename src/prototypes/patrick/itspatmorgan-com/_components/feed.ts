import type { StudioFeedDrawing, StudioFeedItem } from '@/systems/website/components/studio-feed';
import { feed, stills } from '../_data/studio-feed';

// Visuals the site draws live with its own components, by their Studio IDs (drawings in the site's src/data/studio-feed.ts). Every
// other feed item shows the stills Studio drew, in light and dark.
const drawings: Record<string, StudioFeedDrawing> = {
  z29gs4rdpkeb3kc2: 'pattern-engine',
  kr6jxa701c70653w: 'pixel-wave',
  egxhnxp9k7qpmsts: 'pixel-mark',
};

export type FeedEntry = StudioFeedItem & (typeof feed)[number];
export const feedItems: FeedEntry[] = feed.map(item => ({ ...item, drawing: drawings[item.id], still: stills[item.id] }));
