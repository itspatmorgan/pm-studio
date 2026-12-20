// Scenes: an address can open a page in one of its states, so the state can be seen, linked and mapped live
// (a screen on a canvas, src/modules/screens). They read the address once, when the page loads, and save nothing.
// - ?studio-scene=<id> opens a state a component declares with isScene, such as the New prototype dialog.
// - ?studio-theme=light|dark shows the page in that mode without changing the saved preference.
// - ?studio-frame=studio|immersive frames the page that way (frame.tsx) without changing the visit's choice.
// - ?studio-frame=alone shows the page with nothing of the studio around it, for a site that shows it inside a page of
//   its own. It's for looking: a canvas opened alone can't be edited and doesn't remember where it was left.
// - ?studio-at=x,y,width,height opens a canvas at that part of it.
const param = (name: string) => new URLSearchParams(window.location.search).get(name);

/** True when the page was opened in this scene. A component that owns a state starts in it: useState(() => isScene('…')). */
export const isScene = (id: string) => param('studio-scene') === id;

/** The mode the address asks for, if any. */
export function addressTheme(): 'light' | 'dark' | null {
  const theme = param('studio-theme');
  return theme === 'light' || theme === 'dark' ? theme : null;
}

/** The frame the address asks for, if any: a screen shows a page in the studio or immersive, and another site alone. */
export function addressFrame(): 'studio' | 'immersive' | 'alone' | null {
  const frame = param('studio-frame');
  return frame === 'studio' || frame === 'immersive' || frame === 'alone' ? frame : null;
}

/** The part of a canvas the address opens it at, if any. */
export function addressPart(): { x: number; y: number; width: number; height: number } | null {
  const [x, y, width, height] = (param('studio-at') ?? '').split(',').map(Number);
  return [x, y, width, height].every(Number.isFinite) && width > 0 && height > 0 ? { x, y, width, height } : null;
}
