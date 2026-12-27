// The shared formats library. A format is a named canvas size, independent of any brand: a visual is composed at its
// format's pixel size and scaled to wherever it is shown, so its layout never reflows between a tile, a peek, and an
// export. Channel formats are the common sizes a visual is published at (a link preview, a slide, a social post, a page's
// scene); board formats are the tile shapes the Featured board composes for. Add a format here, never in a view.

export type Format = {
  label: string;
  /** The canvas a visual is composed on, in CSS pixels. Exports render at this size times the pixel ratio. */
  width: number;
  height: number;
  /** What it is for. */
  note: string;
  /** Whether it's a size a visual is published at, or a tile shape the board composes. */
  group: 'channel' | 'board';
};

export const FORMATS = {
  'share-card': { label: 'Link preview', width: 1200, height: 630, note: 'The image shown when a link is shared', group: 'channel' },
  'repository-card': { label: 'Repository preview', width: 1280, height: 640, note: 'The image GitHub shows when a repository is shared', group: 'channel' },
  slide: { label: 'Slide', width: 1920, height: 1080, note: '16:9 presentation slide', group: 'channel' },
  'social-portrait': { label: 'Social post', width: 1080, height: 1350, note: '4:5 post for X and LinkedIn', group: 'channel' },
  scene: { label: 'Scene', width: 1120, height: 720, note: 'A product scene at the size its stage is drawn, with room for its caption', group: 'channel' },
  figure: { label: 'Figure', width: 860, height: 720, note: 'A figure beside its name on a page, with its caption', group: 'channel' },
  'figure-wide': { label: 'Wide figure', width: 1240, height: 640, note: 'A figure as wide as the page, with its caption', group: 'channel' },
  video: { label: 'Video', width: 1920, height: 1080, note: '16:9 film for a site, YouTube and LinkedIn', group: 'channel' },
  'video-screen': { label: 'Screen video', width: 1920, height: 1200, note: '16:10 film of a screen, set in a page', group: 'channel' },
  'video-tall': { label: 'Tall video', width: 1080, height: 1920, note: '9:16 film for Reels, Shorts and TikTok', group: 'channel' },
  'video-square': { label: 'Square video', width: 1080, height: 1080, note: 'A film in a feed on X and LinkedIn', group: 'channel' },
  'board-wide': { label: 'Wide tile', width: 1200, height: 630, note: 'The board’s lead tile, and the article art’s own shape', group: 'board' },
  'board-card': { label: 'Card tile', width: 800, height: 450, note: 'A 16:9 tile, the shape of a card in a grid of work', group: 'board' },
  'board-companion': { label: 'Companion tile', width: 600, height: 630, note: 'Beside the wide tile, a third of the board at the same height', group: 'board' },
  'board-portrait': { label: 'Portrait tile', width: 640, height: 800, note: 'A 4:5 tile', group: 'board' },
  'board-square': { label: 'Square tile', width: 720, height: 720, note: 'A square tile for marks and details', group: 'board' },
} as const satisfies Record<string, Format>;

export type FormatId = keyof typeof FORMATS;

export const formatOf = (id: FormatId): Format => FORMATS[id];

/** The CSS aspect-ratio of a format, such as "1200 / 630". */
export const aspectOf = (id: FormatId) => `${FORMATS[id].width} / ${FORMATS[id].height}`;
