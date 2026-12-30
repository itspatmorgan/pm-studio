const POINT = 'studio:point';
/** Starts pointing at something on the page, or stops. */
export const startPointing = () => window.dispatchEvent(new Event(POINT));
export const onPointing = (start: () => void) => {
  window.addEventListener(POINT, start);
  return () => window.removeEventListener(POINT, start);
};

/** ⌘. (Ctrl+. elsewhere) points at something on the page. */
export const pointShortcut = (
  event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'repeat'>,
) => (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && !event.repeat && event.key === '.';
