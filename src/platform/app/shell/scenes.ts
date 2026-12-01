// Scenes: an address can open a page in one of its states, so the state can be seen, linked and mapped live
// (a screen on a canvas, src/modules/screens). Both read the address once, when the page loads, and save nothing.
// - ?studio-scene=<id> opens a state a component declares with isScene, such as the New prototype dialog.
// - ?studio-theme=light|dark shows the page in that mode without changing the saved preference.
const param = (name: string) => new URLSearchParams(window.location.search).get(name);

/** True when the page was opened in this scene. A component that owns a state starts in it: useState(() => isScene('…')). */
export const isScene = (id: string) => param('studio-scene') === id;

/** The mode the address asks for, if any. */
export function addressTheme(): 'light' | 'dark' | null {
  const theme = param('studio-theme');
  return theme === 'light' || theme === 'dark' ? theme : null;
}
