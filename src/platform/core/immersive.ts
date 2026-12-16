// Immersive: a file that fills the window, with the studio folded away to one small mark in its corner that brings the
// studio back (README of the prototypes module, "Immersive"). It's one of the ways the shell frames a page
// (src/platform/app/shell/frame.tsx). A link opens a file that way when:
//   - its item's meta.json "immersive" lists the file's permanent ID, so its links open immersive by default, or
//   - the address asks with ?immersive (and ?immersive=0 asks for the studio around a file that's listed).
// Only arriving does it: going to a file from inside the studio keeps the studio. The rail's Immersive button and ⌘.
// show the open file immersive on purpose, and take it back out.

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

/** What decides immersive as a visitor moves around: the file they arrived at, until they go elsewhere or bring the
 * studio back, and the file they chose to show immersive, until the same. Files by permanent ID. */
export type ImmersiveState = { arrival: string | null; chosen: string | null };

/** Where a visitor starts: at the file they arrived at, if any. */
export const arriveAt = (file: string | null): ImmersiveState => ({ arrival: file, chosen: null });

/** The open file changed. A view changing its own address (?house=) is still the same file, so nothing ends. */
export const openFile = (state: ImmersiveState, file: string | null): ImmersiveState => ({
  arrival: state.arrival === file ? state.arrival : null,
  chosen: state.chosen === file ? state.chosen : null,
});

/** The rail's button or ⌘.: show the open file immersive, or bring the studio back. */
export const toggleImmersive = (state: ImmersiveState, file: string | null, on: boolean): ImmersiveState =>
  on ? { arrival: null, chosen: null } : { ...state, chosen: file };

/** Whether the open file is shown immersive. `asked` is the address's own ask, `listed` its item's declaration. */
export const isImmersive = (
  state: ImmersiveState,
  file: string | null,
  { asked, listed }: { asked: boolean | null; listed: boolean },
): boolean => file !== null && ((state.arrival === file && (asked ?? listed)) || state.chosen === file);
