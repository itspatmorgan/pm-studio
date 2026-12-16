// Immersive: a file that fills the window, with the studio folded away to one small mark in its corner that brings the
// studio back (README of the prototypes module, "Immersive"). A link opens a file that way when:
//   - the prototype's meta.json "immersive" lists the file's permanent ID, so its links open immersive by default, or
//   - the address asks with ?immersive (and ?immersive=0 asks for the studio around a file that's listed).
// Only arriving does it: going to a file from inside the studio keeps the studio, and Present on a file's menu shows the
// open one immersive on purpose.

/** meta.json "immersive": the permanent IDs of the files whose links open immersive. [] (or none) for none. */
export type ImmersiveSetting = string[];

const ID = /^[0-9a-hjkmnp-tv-z]{16}$/;

export const isImmersiveSetting = (value: unknown): value is ImmersiveSetting =>
  Array.isArray(value) && value.every(id => typeof id === 'string' && ID.test(id));

/** The listed files that are among a prototype's files. A file that's gone is dropped, so a link never breaks. */
export function resolveImmersive(setting: unknown, artifacts: readonly { studioId?: string }[]): string[] {
  if (!isImmersiveSetting(setting)) return [];
  const ids = new Set(artifacts.map(a => a.studioId).filter(Boolean));
  return setting.filter(id => ids.has(id));
}

/** The address's own ask, if any: ?immersive (or =1) asks for immersive, ?immersive=0 for the studio. */
export function askedImmersive(search: string): boolean | null {
  const value = new URLSearchParams(search).get('immersive');
  if (value === null) return null;
  return value !== '0' && value !== 'false';
}
