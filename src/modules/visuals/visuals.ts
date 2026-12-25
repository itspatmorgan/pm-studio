// What the Visuals build puts in the manifest (contributions.visuals), read by the Visuals pages, the Featured board, and
// a website through the published manifest. Plain data, so Node and the browser share it.
import type { FormatId } from './lib/formats.ts';
import type { SavedEntry } from './saved.ts';

// Where a version stands: in the running (exploring, when its defineVisual declares no status), picked (selected) or
// rejected. A visual has at most one pick: the one a board shows and an export renders. Rejected versions fold away.
export const STATUSES = ['exploring', 'rejected', 'selected'] as const;
export type Status = (typeof STATUSES)[number];

export type VisualVersion = {
  /** The view's permanent id: its address in its prototype is artifacts/<this>. */
  studioId: string;
  /** Its path in the prototype's folder, such as missed-threats/v01.tsx. */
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

// A visual: one image in a prototype, drawn at one format and made better version by version. It is a folder of versions
// (<prototype>/<visual>/v01.tsx…), named by the folder's name (visualName in shared.tsx, as the navigation names any folder), moved and renamed like any folder. Folders that
// hold no versions group visuals. Its versions declare its visual type, if it has one, and at most one is picked.
export type Visual = {
  /** Its prototype's ID and its folder's path, such as samples/launch/missed-threats, as the Featured board keys it. */
  id: string;
  /** The prototype's ID (VisualPrototype). */
  prototype: string;
  /** The prototype's permanent identity, for the visual's addresses. */
  prototypeStudioId: string;
  /** The visual's folder in the prototype, such as missed-threats or scenes/missed-threats. */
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

// What the module knows of a prototype that holds visuals or saved exports: the work a set of visuals is for, such as a case
// study, a product, or a series. What the visuals share (a brief, sources, exports) is kept beside them in its folder.
export type VisualPrototype = {
  /** Its permanent identity (meta.json studioId), which its address is made of. */
  studioId: string;
  /** Its folder's path in src/prototypes/ (places.ts), such as samples/launch. */
  id: string;
  title: string;
  /** Its visuals' ids (<prototype>/<folder>) in the prototype's order (meta.json "order", as a prototype's files are). */
  visuals: string[];
  /** Its saved exports (its exports.json, saved.ts), newest first. */
  saved: SavedExport[];
};

/** A saved export as the app shows it: its record, where the file is, which visual it's of, and whether its version has
 * changed since. */
export type SavedExport = SavedEntry & {
  /** The file's repository path, such as src/prototypes/patrick/ade/hosted-media/exports/hero-v01-1120x720.png. */
  path: string;
  /** The visual its version belongs to (<prototype>/<folder>), or null once that version is gone. */
  visual: string | null;
  /** Whether the version's drawing, or its film, differs from the one this file was made from. */
  changed: boolean;
};

/** What visual types are made for, in the order New visual lists them. One with no types isn't shown. */
export const GROUPS = ['Website', 'Writing', 'Social', 'Video'] as const;
export type Group = (typeof GROUPS)[number];

/** A visual type, with how to make it. `short` is its word in a prototype's navigation ("Scene · Missed threats"); `file`
 * is its skill in the module, which an agent follows to make one (unless the prototype's system overrides it:
 * visualTypes.ts). */
export type VisualType = {
  id: string;
  label: string;
  short: string;
  /** What it's for, one of GROUPS: how New visual groups them. */
  group: Group;
  formats: readonly FormatId[];
  description: string;
  /** What they get back, in a sentence or two: New visual shows it for the type chosen. */
  gives: string;
  /** Where its pick goes when it's put to use (into the system, or exported into the site): "Once picked". */
  ships: string;
  file: string;
};

export type VisualsContribution = {
  prototypes: VisualPrototype[];
  /** Every visual of every prototype, in prototype order. */
  visuals: Visual[];
  types: readonly VisualType[];
};
