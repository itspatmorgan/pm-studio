// The text fonts a page starts with, by the addresses a site's build gives them, for a site to preload in its head. Preloaded, a page
// paints in its own type from its first frame, rather than in a fallback that changes a frame later.
import newsreader from '../assets/fonts/newsreader-normal.woff2?url';
import geist from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url';

export const fonts: string[] = [newsreader, geist];
