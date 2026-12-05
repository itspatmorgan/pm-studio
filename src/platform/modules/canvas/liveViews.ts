// Which views on a canvas stay live (mounted). A view mounts when it comes near the viewport;
// past MAX_LIVE the ones seen longest ago unmount, so memory stays bounded however large the
// canvas is. An unmounted view keeps its sized frame, so nothing moves.

export const MAX_LIVE = 30;
// A phone or tablet keeps far fewer: each live view is a whole page in a frame, and a mobile browser that runs out of
// memory reloads the tab, so a canvas of screens never finishes loading there.
export const MAX_LIVE_MOBILE = 6;
const MOBILE = '(pointer: coarse), (max-width: 767px)';
/** How many views this device keeps live at once. */
export const liveBudget = () =>
  typeof matchMedia === 'function' && matchMedia(MOBILE).matches ? MAX_LIVE_MOBILE : MAX_LIVE;
// Never unmount a view seen this recently (panning back and forth doesn't thrash).
const EVICT_GRACE_MS = 5000;
// How often the canvas checks for views to unmount.
export const SWEEP_INTERVAL_MS = 3000;
// New views go live at most this often: several heavy views mounting in one frame freeze panning.
export const MOUNT_INTERVAL_MS = 150;

// admit(now): true for at most one new view per interval; the rest wait as placeholders.
export function createMountGate(intervalMs = MOUNT_INTERVAL_MS) {
  let last = -Infinity;
  return (now: number) => {
    if (now - last < intervalMs) return false;
    last = now;
    return true;
  };
}

// The ids to unmount: views no longer on the canvas, and the least recently seen ones beyond the budget, counting the
// visible views still waiting to go live. `lastSeen` maps each live view to when it was last visible.
export function pickEvictions({
  lastSeen,
  visible,
  onCanvas,
  now,
  budget = MAX_LIVE,
}: {
  lastSeen: Map<string, number>;
  visible: Set<string>;
  onCanvas: Set<string>;
  now: number;
  budget?: number;
}): string[] {
  const gone = [...lastSeen.keys()].filter(id => !onCanvas.has(id));
  const waiting = [...visible].filter(id => !lastSeen.has(id)).length;
  const excess = lastSeen.size - gone.length + waiting - budget;
  if (excess <= 0) return gone;
  const oldest = [...lastSeen.entries()]
    .filter(([id, seen]) => onCanvas.has(id) && !visible.has(id) && now - seen >= EVICT_GRACE_MS)
    .sort((a, b) => a[1] - b[1])
    .slice(0, excess)
    .map(([id]) => id);
  return [...gone, ...oldest];
}
