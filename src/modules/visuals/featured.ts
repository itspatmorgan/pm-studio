// Featured: the visuals this studio leads with, in board order. Featuring is curation, not a kind of visual: any
// visual of any family can be featured. Studio's front page shows them live below the search, and itspatmorgan.com
// mirrors the same list through the published manifest (contributions.visuals.featured). A visual is here only if it is
// compelling on its own: the board is the most visual view of the studio, so every featured visual has to earn its place.
//
// An entry names a visual (drawn at its selected version's format) plus how the board places it and what its peek says
// about the work and where it leads: tile, then peek, then source. The peek belongs to the entry, not the project, since
// one project can feature more than one visual.

export type FeaturedVisual = {
  /** The visual, named by the permanent ID of one of its versions (its pick, usually), so renaming or moving its folder
   * keeps it featured. The board draws the visual's current pick, whichever version that is. */
  visual: string;
  /** The tile's width on the board: a wide lead (two thirds), a third, or a half. */
  tile: 'wide' | 'third' | 'half';
  /** A few words above the title in the peek: the company for a case study, or what kind of visual it is. */
  line: string;
  title: string;
  /** Two or three sentences for the peek: what the work is and why it matters, in the site's own words. */
  summary: string;
  /** Where the work goes deeper, first link first: a Studio address (by permanent identity, as /visuals/<project>) or a
   * website URL. */
  links: { label: string; href: string }[];
  /** A rendered loop and poster under public/, for places that can't draw the view live yet. Null when none is needed. */
  clip: { video: string; poster: string } | null;
};

const SITE = 'https://itspatmorgan.com';

export const FEATURED: FeaturedVisual[] = [
  {
    visual: 'z29gs4rdpkeb3kc2',
    tile: 'wide',
    line: 'Tool for Unknown Arts',
    title: 'Pattern Engine',
    summary:
      'A generative art tool that draws the feature art for every Unknown Arts article I publish. Each article keeps its settings, so its art can be opened, tuned and redrawn.',
    links: [
      { label: 'Open Pattern Engine', href: '/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx' },
      { label: 'Read the articles', href: `${SITE}/writing` },
    ],
    clip: { video: '/featured/pattern-engine.mp4', poster: '/featured/pattern-engine.jpg' },
  },
  {
    visual: 'kr6jxa701c70653w',
    tile: 'third',
    line: 'Type study',
    title: 'Pixel Wave',
    summary:
      'A split-flap text reveal for crafted interfaces. Letters flip through Geist Pixel and settle into Geist Sans, then pixelate again under the pointer.',
    links: [{ label: 'Open its component page', href: '/systems/v4576ka1mbpbqdp1/components/pixel-wave-text' }],
    clip: { video: '/featured/pixel-wave.mp4', poster: '/featured/pixel-wave.jpg' },
  },
  {
    visual: 'txcgzk5n4kcghqpv',
    tile: 'third',
    line: 'Sublime Security',
    title: 'Giving a security agent the right amount of control',
    summary:
      'At Sublime Security, I lead design for ADÉ, an AI agent that writes detection rules, and gives security teams control over its autonomy.',
    links: [
      { label: 'See the visuals', href: '/visuals/qfyt3y16jwwywj5x' },
      { label: 'Read the case study', href: `${SITE}/work/sublime-agents` },
    ],
    clip: null,
  },
  {
    visual: '7fz9b433wn57aqnj',
    tile: 'third',
    line: 'Design Studio',
    title: 'Building a design environment for people and agents',
    summary:
      "I designed and built Design Studio on my own: the environment where Sublime's product team and their agents prototype together, and an open-source version for any team.",
    links: [
      { label: 'See the visuals', href: '/visuals/4bee45t1pwve1sn0' },
      { label: 'Read the case study', href: `${SITE}/work/design-studio` },
    ],
    clip: null,
  },
  {
    visual: 'egxhnxp9k7qpmsts',
    tile: 'third',
    line: 'Identity',
    title: 'Pixel Mark',
    summary: 'My mark: four pixels that spell P in braille. Its pixels cycle on hover, and it doubles as my site’s sidebar toggle.',
    links: [{ label: 'Open its component page', href: '/systems/v4576ka1mbpbqdp1/components/logo' }],
    clip: { video: '/featured/pixel-mark.mp4', poster: '/featured/pixel-mark.jpg' },
  },
  {
    visual: '6bxternk4dfakd0r',
    tile: 'half',
    line: 'Signal Sciences',
    title: 'Expanding a security platform for a new use case',
    summary:
      'At Signal Sciences, I shaped how a new bot defense SKU came to market by extending the platform instead of building a separate product.',
    links: [{ label: 'Read the case study', href: `${SITE}/work/expansion` }],
    clip: null,
  },
  {
    visual: 'rg0wej5qt0abax6e',
    tile: 'half',
    line: 'JupiterOne',
    title: 'Making a complex query language approachable',
    summary:
      'At JupiterOne, I designed a visual query builder that taught J1QL, a proprietary graph query language, as customers used it.',
    links: [{ label: 'Read the case study', href: `${SITE}/work/query-language` }],
    clip: null,
  },
];
