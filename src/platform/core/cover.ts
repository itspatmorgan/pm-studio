// A prototype's cover: the file its card shows on the gallery (README of the prototypes module, "Covers").
// meta.json "cover" declares it, as one of:
//   "auto"            the first view or screen in its navigation; what a new prototype is created with
//   "<permanent ID>"  a file someone picked ("Use as cover")
//   null              no cover: the card shows the module's icon
// A missing field also shows no cover, so a prototype made before covers is unchanged until someone sets one.

// The kinds of file a card can show: ones drawn as a page.
export const COVER_FILE_TYPES: readonly string[] = ['view', 'screens'];

export type CoverSetting = 'auto' | string | null;

export const isCoverSetting = (value: unknown): value is CoverSetting =>
  value === null || (typeof value === 'string' && (value === 'auto' || /^[0-9a-hjkmnp-tv-z]{16}$/.test(value)));

/** The permanent ID of the file a cover setting shows, among a prototype's files in navigation order, or undefined. A
 * picked file that's gone falls back to "auto", so a card never breaks. */
export function resolveCover(
  setting: unknown,
  artifacts: readonly { studioId?: string; fileType: string }[],
): string | undefined {
  if (setting === undefined || setting === null || !isCoverSetting(setting)) return undefined;
  const eligible = artifacts.filter(a => a.studioId && COVER_FILE_TYPES.includes(a.fileType));
  if (setting !== 'auto') {
    const picked = eligible.find(a => a.studioId === setting);
    if (picked) return picked.studioId;
  }
  return eligible[0]?.studioId;
}
