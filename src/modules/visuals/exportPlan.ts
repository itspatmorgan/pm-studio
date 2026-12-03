// What an export writes, decided without a browser: which versions, at which formats and sizes, in which file type, and
// each file's name. The Export dialog (ExportDialog.tsx) shows this plan before anything is drawn, and the drawing
// (node/export.ts) follows it, so what the dialog lists is what lands in exports/.
import { FORMATS, type FormatId } from './lib/formats.ts';
import type { Visual, VisualVersion, VisualsContribution } from './visuals.ts';

/** The file types an export writes, each encoded for the web (node/export.ts). */
export const FILE_TYPES = {
  webp: { label: 'WebP', extension: 'webp', note: 'The smallest file, for websites.' },
  jpeg: { label: 'JPEG', extension: 'jpg', note: 'For social posts and share cards: every app takes it.' },
  png: { label: 'PNG', extension: 'png', note: 'Lossless, for slides and further editing.' },
} as const;
export type FileType = keyof typeof FILE_TYPES;
export const isFileType = (value: unknown): value is FileType => typeof value === 'string' && value in FILE_TYPES;

export type ExportSettings = {
  type: FileType;
  /** Device pixels per CSS pixel: 1 for the format's exact size, 2 for a sharper file at twice the size. */
  scale: 1 | 2;
  dark: boolean;
};

/** One file an export writes. */
export type PlannedFile = {
  visual: Visual;
  version: VisualVersion;
  format: FormatId;
  /** The file's size in pixels: the format's, times the scale. */
  width: number;
  height: number;
  name: string;
};

const versionName = (version: VisualVersion) => version.path.split('/').at(-1)!.replace(/\.tsx$/, '');

/** A file's name: the visual's folder (its slashes as dashes), the version unless it's the pick, the format when the
 * version has more than one, the format's size, and the scale and theme when they aren't the default.
 * ade/scenes/team-control's pick at 1120 × 720 as WebP is scenes-team-control-1120x720.webp; brand/article-art's pick as
 * a social post is article-art-social-portrait-1080x1350.webp. */
export function fileName(visual: Visual, version: VisualVersion, settings: ExportSettings, format: FormatId = version.format) {
  const { width, height } = FORMATS[format];
  const pick = visual.selected?.studioId === version.studioId;
  return [
    visual.folder.replaceAll('/', '-'),
    pick ? '' : `-${versionName(version)}`,
    (version.formats ?? [version.format]).length > 1 ? `-${format}` : '',
    `-${width}x${height}`,
    settings.dark ? '-dark' : '',
    settings.scale === 2 ? '@2x' : '',
    `.${FILE_TYPES[settings.type].extension}`,
  ].join('');
}

/** What to draw: each requested visual's pick, or the requested version. A project or visual with no pick is skipped. */
export function chooseVersions(index: VisualsContribution, what: string[]) {
  const chosen: { visual: Visual; version: VisualVersion }[] = [];
  const skipped: { visual: string; reason: string }[] = [];
  const pickOf = (visual: Visual) => {
    if (visual.selected) chosen.push({ visual, version: visual.selected });
    else skipped.push({ visual: visual.id, reason: 'No pick yet' });
  };
  if (!what.length) index.visuals.forEach(pickOf);
  for (const name of what) {
    const project = index.projects.find(p => p.id === name || p.studioId === name);
    const visual = index.visuals.find(v => v.id === name);
    const owner = index.visuals.find(v => v.versions.some(version => version.studioId === name));
    if (project) index.visuals.filter(v => v.project === project.id).forEach(pickOf);
    else if (visual) pickOf(visual);
    else if (owner) chosen.push({ visual: owner, version: owner.versions.find(v => v.studioId === name)! });
    else throw new Error(`Nothing called “${name}”: name a project, a visual (project/folder) or a version’s ID.`);
  }
  return { chosen, skipped };
}

/** Every file an export of `what` writes with these settings: one for each format of each chosen version. */
export function planExport(index: VisualsContribution, what: string[], settings: ExportSettings) {
  const { chosen, skipped } = chooseVersions(index, what);
  const files: PlannedFile[] = chosen.flatMap(({ visual, version }) =>
    (version.formats ?? [version.format]).map(format => ({
      visual,
      version,
      format,
      width: FORMATS[format].width * settings.scale,
      height: FORMATS[format].height * settings.scale,
      name: fileName(visual, version, settings, format),
    })),
  );
  return { files, skipped };
}
