// Featured: the work this studio leads with, on the front page board: visuals, and prototypes' own files shown live.
// Featuring is curation, not a visual type: any visual can be featured, by an Admin, with Add to Featured on its menu
// (server.ts, feature), and stays one visual. A prototype's file is added in featured.json, and arranged in the app.
// The list is content, not code: src/visuals/featured.json, in board order, which the app writes and anyone may edit.
// Studio's front page shows the board live below the search, and a website can mirror it through the published manifest
// (contributions.visuals.featured).
//
// An entry names a visual by the permanent ID of one of its versions (its pick, usually), so a rename or move keeps it
// featured; the board draws the visual's current pick. Everything else is optional: the peek says the project's title and
// line and links to the project until the entry says more.
import { isPrototype, projectDir } from './places.ts';

/** An entry as featured.json stores it. */
export type FeaturedEntry = (
  | {
      /** A version of the visual, by its permanent ID. The board draws the visual's current pick. */
      visual: string;
    }
  | {
      /** A prototype's file, by its permanent address, drawn live: a view, or a screen, which can show any page of the
       *  studio, a system's among them. */
      file: string;
      /** The size it's laid out at, which gives its tile its shape. */
      size: { width: number; height: number };
    }
) &
  FeaturedWording;
type FeaturedWording = {
  /** A few words above the title in the peek. The project's line by default. */
  line?: string;
  /** The peek's title. The project's title by default. */
  title?: string;
  /** Two or three sentences for the peek: what the work is and why it matters. None by default. */
  summary?: string;
  /** Where the work goes deeper, first link first: a permanent Studio address or an https URL. The project by default. */
  links?: { label: string; href: string }[];
  /** A rendered loop and its poster, for places that can't draw the view live (a website's grid), as paths inside the
   *  visual's project folder, such as hosted-media/featured/pixel-wave.mp4 (CLIP_FILE). The manifest publishes each
   *  at its address (clipAddress), and the build copies it there (vite.ts). */
  clip?: { video: string; poster: string } | null;
};

/** The file: src/visuals/featured.json. */
export type FeaturedFile = { formatVersion: 1; featured: FeaturedEntry[] };

/** An entry as the manifest publishes it, with every field filled in, so the board and a website read one shape. Its
 *  clip is given by address (clipAddress), from the site's root. */
export type FeaturedItem = Required<Omit<FeaturedWording, 'clip'>> & { clip: { video: string; poster: string } | null } & (
    | { visual: string; file?: undefined }
    | { file: string; size: { width: number; height: number }; visual?: undefined }
  );

/** The permanent ID that names an entry to the module's route: its visual's version, or its file. */
export const featuredId = (entry: { visual?: string; file?: string }) => entry.visual ?? entry.file!.split('/').at(-1)!;

/** A prototype file's permanent address, as `file` gives it. */
export const FEATURED_FILE_ADDRESS = /^\/prototypes\/([a-z0-9]{16})\/artifacts\/([a-z0-9]{16})$/;

/** A clip's path in its project: plain folder and file names, nothing that leaves the project. */
export const CLIP_FILE = /^(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*[A-Za-z0-9_-][A-Za-z0-9._-]*\.(?:mp4|webm|jpg|jpeg|png|webp)$/;

/** Where a project's clip is served: the dev server serves src/ at the site's root, and the build copies it to the same
 *  place (vite.ts), so one address works in both, and a website reads it from the published manifest. */
export const clipAddress = (project: string, file: string) => `/${projectDir(project).replace(/^src\//, '')}/${file}`;

/** A published clip address the build may copy: inside a project (places.ts), with no step out of it. */
export const isClipAddress = (address: string) =>
  CLIP_FILE.test(/^\/(?:visuals|prototypes\/[a-z0-9-]+)\/[a-z0-9-]+\/(.+)$/.exec(address)?.[1] ?? '');

export const FEATURED_FILE = 'featured.json';

/** How each featured clip is played, for node/record.ts: the studio's own, beside featured.json. */
export const SCENES_FILE = 'featured-scenes.js';

// The same for a prototype's file: its prototype's title, and a link to the file itself.
export const featuredFileDefaults = (file: string, title: string) => ({
  line: 'Prototype',
  title,
  summary: '',
  links: [{ label: 'Open the prototype', href: file }],
});
export type FeaturedDefaults = ReturnType<typeof featuredDefaults>;

// What an entry says where it doesn't say its own: its project's line and title, no summary, and a link to the project.
// The build fills these in, and the peek's editor shows them, so leaving a field as its default keeps it following the
// project.
export const featuredDefaults = (project: { id: string; studioId: string; title: string; line: string }) => ({
  line: project.line,
  title: project.title,
  summary: '',
  links: [{ label: 'See the visuals', href: isPrototype(project.id) ? `/prototypes/${project.studioId}/overview` : `/visuals/${project.studioId}` }],
});

// A link a peek may hold: a permanent Studio address (a prototype's view, a system's component, Visuals or a project or
// file in it) or an https URL. How the page is framed is the studio's declaration (studio.config.json `frame`), not
// the link's, so a link is only the address; the board and a website's feed both follow it.
const STUDIO_LINK =
  /^\/(prototypes\/[a-z0-9]{16}\/(artifacts\/[a-z0-9]{16}|overview)|systems\/[a-z0-9]+\/components\/[a-z0-9-]+|visuals|visuals\/[a-z0-9]{16}(\/artifacts\/[a-z0-9]{16})?)$/;
const WEB_LINK = /^https:\/\/[^\s]+$/;
export const isFeaturedLink = (href: string) => STUDIO_LINK.test(href) || WEB_LINK.test(href);

// The longest each field may be, so a peek stays a peek.
export const FEATURED_LIMITS = { line: 60, title: 120, summary: 480, label: 40, links: 4 } as const;
