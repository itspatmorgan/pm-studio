// Featured: the visuals this studio leads with, on the front page board. Featuring is curation, not a visual type: any
// visual can be featured, by an Admin, with Add to Featured on its menu (server.ts, feature), and stays one visual.
// The list is content, not code: src/visuals/featured.json, in board order, which the app writes and anyone may edit.
// Studio's front page shows the board live below the search, and a website can mirror it through the published manifest
// (contributions.visuals.featured).
//
// An entry names a visual by the permanent ID of one of its versions (its pick, usually), so a rename or move keeps it
// featured; the board draws the visual's current pick. Everything else is optional: the peek says the project's title and
// line and links to the project until the entry says more.

/** An entry as featured.json stores it. */
export type FeaturedEntry = {
  /** A version of the visual, by its permanent ID. The board draws the visual's current pick. */
  visual: string;
  /** A few words above the title in the peek. The project's line by default. */
  line?: string;
  /** The peek's title. The project's title by default. */
  title?: string;
  /** Two or three sentences for the peek: what the work is and why it matters. None by default. */
  summary?: string;
  /** Where the work goes deeper, first link first: a permanent Studio address or an https URL. The project by default. */
  links?: { label: string; href: string }[];
  /** A rendered loop and poster under public/, for places that can't draw the view live. */
  clip?: { video: string; poster: string } | null;
};

/** The file: src/visuals/featured.json. */
export type FeaturedFile = { formatVersion: 1; featured: FeaturedEntry[] };

/** An entry as the manifest publishes it, with every field filled in, so the board and a website read one shape. */
export type FeaturedVisual = Required<Omit<FeaturedEntry, 'clip'>> & { clip: { video: string; poster: string } | null };

export const FEATURED_FILE = 'featured.json';

/** How each featured clip is played, for node/record.ts: the studio's own, beside featured.json. */
export const SCENES_FILE = 'featured-scenes.js';

// What an entry says where it doesn't say its own: its project's line and title, no summary, and a link to the project.
// The build fills these in, and the peek's editor shows them, so leaving a field as its default keeps it following the
// project.
export const featuredDefaults = (project: { studioId: string; title: string; line: string }) => ({
  line: project.line,
  title: project.title,
  summary: '',
  links: [{ label: 'See the visuals', href: `/visuals/${project.studioId}` }],
});

// A link a peek may hold: a permanent Studio address (a prototype's view, a system's component, Visuals or a project or
// file in it) or an https URL.
const STUDIO_LINK =
  /^\/(prototypes\/[a-z0-9]{16}\/artifacts\/[a-z0-9]{16}|systems\/[a-z0-9]+\/components\/[a-z0-9-]+|visuals|visuals\/[a-z0-9]{16}(\/artifacts\/[a-z0-9]{16})?)$/;
const WEB_LINK = /^https:\/\/[^\s]+$/;
export const isFeaturedLink = (href: string) => STUDIO_LINK.test(href) || WEB_LINK.test(href);

// The longest each field may be, so a peek stays a peek.
export const FEATURED_LIMITS = { line: 60, title: 120, summary: 480, label: 40, links: 4 } as const;
