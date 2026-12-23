// What the Visuals build puts in the manifest (contributions.visuals), read by the Visuals pages, the Featured board, and
// a website through the published manifest. Plain data, so Node and the browser share it.
import type { FormatId } from './lib/formats.ts';
import type { FeaturedItem } from './featured.ts';
import type { SavedEntry } from './saved.ts';

// Where a version stands: in the running (exploring, when its defineVisual declares no status), picked (selected) or
// rejected. A visual has at most one pick: the one a board shows and an export renders. Rejected versions fold away.
export const STATUSES = ['exploring', 'rejected', 'selected'] as const;
export type Status = (typeof STATUSES)[number];

export type VisualVersion = {
  /** The view's permanent id: its address, /visuals/<project>/artifacts/<this>. */
  studioId: string;
  /** Its path in the project's folder, such as missed-threats/v01.tsx. */
  path: string;
  format: FormatId;
  /** Every format it's drawn at: its `format` first, then its `alsoAt` (useFormat). */
  formats: FormatId[];
  /** A moving visual's still moment, in seconds (its defineVisual `still`), where a held preview stops. Absent for a still. */
  still?: number;
  /** A film's version: where each format's film or storyboard plays from (its defineVisual `film`). */
  film?: Partial<Record<FormatId, string>>;
  status: Status;
  /** What the next version should change from this one (its defineVisual `direction`). */
  direction?: string;
  /** Where it's in use, when it's the version the system and the site draw now (its defineVisual `live`). */
  live?: string;
};

// A visual: one image in a project, drawn at one format and made better version by version. It is a folder of versions
// (src/visuals/<project>/<visual>/v01.tsx…), named by the folder's name (visualName in shared.tsx, as the navigation names any folder), moved and renamed like any folder. Folders that
// hold no versions group visuals. Its versions declare its visual type, if it has one, and at most one is picked.
export type Visual = {
  /** Its name in the section: <project>/<folder path>, such as ade/missed-threats, as the Featured board keys it. */
  id: string;
  /** The project's folder name in src/visuals/. */
  project: string;
  /** The project's permanent identity, for the visual's addresses (/visuals/<this>/artifacts/<version>). */
  projectStudioId: string;
  /** The visual's folder in the project, such as missed-threats or scenes/missed-threats. */
  folder: string;
  /** Its visual type's id, or null when it has none. */
  type: string | null;
  /** Versions in order, v01 first. */
  versions: VisualVersion[];
  /** The selected version's view, or null while none is. */
  selected: VisualVersion | null;
  /** The version in use on the site, or null while none has been put to use. It can differ from the pick. */
  live: VisualVersion | null;
};

// A project: the work a set of visuals is for, such as a case study, a product, or a series. It is the folder
// (src/visuals/<project>/), opened at /visuals/<id> like a prototype, and holds what the visuals share (a brief, sources,
// exports) beside the visuals themselves.
export type VisualProject = {
  /** Its permanent identity (meta.json studioId), as a prototype's: its address is /visuals/<this>. */
  studioId: string;
  /** Its folder's name in src/visuals/. */
  id: string;
  title: string;
  /** The line that introduces it: the company for a case study, or what kind of work it is. */
  line: string;
  /** Its visuals' ids (<project>/<folder>) in the project's order (meta.json "order", as a prototype's files are). */
  visuals: string[];
  /** Its saved exports (its exports.json, saved.ts), newest first. */
  saved: SavedExport[];
};

/** A saved export as the app shows it: its record, where the file is, which visual it's of, and whether its version has
 * changed since. */
export type SavedExport = SavedEntry & {
  /** The file's repository path, such as src/visuals/ade/hosted-media/exports/hero-v01-1120x720.png. */
  path: string;
  /** The visual its version belongs to (<project>/<folder>), or null once that version is gone. */
  visual: string | null;
  /** Whether the version's drawing, or its film, differs from the one this file was made from. */
  changed: boolean;
};

/** What visual types are made for, in the order the Visual types page shows them. One with no types isn't shown. */
export const GROUPS = ['Website', 'Writing', 'Social', 'Video'] as const;
export type Group = (typeof GROUPS)[number];

/** A visual type, with how to make it. `short` is its word in a project's navigation ("Scene · Missed threats"); `file`
 * is its skill in the module, which an agent follows to make one (unless the project's system overrides it:
 * visualTypes.ts). */
export type VisualType = {
  id: string;
  label: string;
  short: string;
  /** What it's for, one of GROUPS: how the Visual types page is arranged. */
  group: Group;
  formats: readonly FormatId[];
  description: string;
  /** A request someone would make for one, in their own words: shown as "Ask for one" on the Visual types page. */
  ask: string;
  /** What they get back, in a sentence or two: "What you get". */
  gives: string;
  /** Where its pick goes when it's put to use (into the system, or exported into the site): "Once picked". */
  ships: string;
  file: string;
  /** How to make it (the skill's body), in Markdown, for the Visual types page. */
  text: string;
};

export type VisualsContribution = {
  projects: VisualProject[];
  /** Every visual of every project, in project order. */
  visuals: Visual[];
  types: readonly VisualType[];
  /** The featured visuals on the front page board, in order (featured.ts). */
  featured: FeaturedItem[];
};
