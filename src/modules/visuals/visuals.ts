// What the Visuals build puts in the manifest (contributions.visuals), read by the Visuals pages, the Featured board, and
// itspatmorgan.com through the published manifest. Plain data, so Node and the browser share it.
import type { FormatId } from './lib/formats.ts';
import type { Family } from './families.ts';
import type { FeaturedVisual } from './featured.ts';

// Where a version stands: in the running (exploring, the default), picked (selected) or rejected. A visual has at most one
// pick: the one a board shows and an export renders. Rejected versions fold away and aren't built from.
export const STATUSES = ['exploring', 'rejected', 'selected'] as const;
export type Status = (typeof STATUSES)[number];

export type VisualVersion = {
  /** The view's permanent id, which the version's record is keyed on, so renaming the file keeps its notes. */
  studioId: string;
  /** Its path in the project's folder, such as card/v01.tsx. */
  path: string;
  format: FormatId;
  /** A moving visual's still moment, in seconds (its defineVisual `still`), where a held preview stops. Absent for a still. */
  still?: number;
  status: Status;
  note?: string;
};

// A visual: one visual in a project, drawn at one format and made better version by version. Its versions are the files
// in its folder (src/visuals/<project>/<visual>/v01.tsx…), and at most one is selected.
export type Visual = {
  /** Its permanent identity (meta.json "visuals"[].studioId): its address, /visuals/<project>/artifacts/<this>, opens its pick. */
  studioId: string;
  /** Its name in the section: <project>/<visual>, such as ade/card, as featured.ts and meta.json refer to it. */
  id: string;
  /** The project's folder name in src/visuals/. */
  project: string;
  /** The project's permanent identity, for the visual's addresses (/visuals/<this>/artifacts/<id>). */
  projectStudioId: string;
  /** The visual's folder name in the project. */
  folder: string;
  /** A short name to remember it by, shown in the navigation after its family and as its heading ("Missed threats"). */
  name: string;
  /** What it says or shows, in a sentence: its description under the name. */
  title: string;
  family: string;
  /** Versions in order, v01 first. */
  versions: VisualVersion[];
  /** The selected version's view, or null while none is. */
  selected: VisualVersion | null;
};

// A project: the work a set of visuals is for, such as a case study, a product, or a series. It is the folder
// (src/visuals/<project>/), opened at /visuals/<project> like a prototype, and holds what the visuals share: its brief,
// sources and exports, beside the visuals themselves.
export type VisualProject = {
  /** Its permanent identity (meta.json studioId), as a prototype's: its address is /visuals/<this>. */
  studioId: string;
  /** Its folder's name in src/visuals/. */
  id: string;
  title: string;
  /** The line that introduces it: the company for a case study, or what kind of work it is. */
  line: string;
  /** Its visuals' ids (<project>/<visual>) in the project's own order, the story's order for a case study. */
  visuals: string[];
};

export type VisualsContribution = {
  projects: VisualProject[];
  /** Every visual of every project, in project order. */
  visuals: Visual[];
  families: readonly Family[];
  /** The featured visuals on the front page board, in order (featured.ts). */
  featured: FeaturedVisual[];
};

// The record beside a project's visuals (_iterations.json): only each version's status and note. The files in the visuals'
// folders are the version list, so a record entry with no file, or a file with no entry, is reported rather than guessed at.
export type IterationsRecord = {
  formatVersion: 1;
  versions: Record<string, { status: Status; note?: string }>;
};
