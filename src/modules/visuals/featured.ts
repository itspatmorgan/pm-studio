// Featured: the visuals this studio leads with, on the front page board. Featuring is curation, not a kind of visual: any
// visual can be featured, by an Admin, with Feature on front page on its menu (server.ts, feature), and stays one visual.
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
