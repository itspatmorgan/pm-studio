// Scenes: an address can open a page in one of its states, so the state can be seen, linked and mapped live
// (a screen on a canvas, src/modules/screens). They read the address once, when the page loads, and save nothing.
// - ?studio-scene=<id> opens a state a component declares with isScene, such as the New prototype dialog.
// - ?studio-theme=light|dark shows the page in that mode without changing the saved preference.
// - ?studio-frame=studio|immersive frames the page that way (frame.tsx) without changing the visit's choice.
const param = (name: string) => new URLSearchParams(window.location.search).get(name);

/** True when the page was opened in this scene. A component that owns a state starts in it: useState(() => isScene('…')). */
export const isScene = (id: string) => param('studio-scene') === id;

/** The mode the address asks for, if any. */
export function addressTheme(): 'light' | 'dark' | null {
  const theme = param('studio-theme');
  return theme === 'light' || theme === 'dark' ? theme : null;
}

/** The frame the address asks for, if any (?studio-frame=studio|immersive): a screen shows a page in either. */
export function addressFrame(): 'studio' | 'immersive' | null {
  const frame = param('studio-frame');
  return frame === 'studio' || frame === 'immersive' ? frame : null;
}
