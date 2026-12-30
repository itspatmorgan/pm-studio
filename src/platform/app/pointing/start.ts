const POINT = 'studio:point';
/** Has the person point at something on the page, or calls it off. */
export const startPointing = (start = true) => window.dispatchEvent(new CustomEvent(POINT, { detail: start }));
export const onPointing = (started: (start: boolean) => void) => {
  const listen = (event: Event) => started((event as CustomEvent<boolean>).detail);
  window.addEventListener(POINT, listen);
  return () => window.removeEventListener(POINT, listen);
};
