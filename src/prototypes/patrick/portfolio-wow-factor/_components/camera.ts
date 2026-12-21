import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

// A camera over a flat world, as a map has: scroll or pinch to come closer, drag to move, and `frame` to fly to something.
// It writes straight to the world's transform, so moving it never redraws the page, and gives the zoom to CSS as `--z`.

export type Rect = { x: number; y: number; w: number; h: number };
type Shot = { x: number; y: number; z: number };

const FLIGHT = 850;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function useCamera({ world, margin, reduced, spots, onLook }: { world: { w: number; h: number }; margin: number; reduced: boolean; spots: (Rect & { id: string })[]; onLook: (id: string | null) => void }) {
  const view = useRef<HTMLElement>(null);
  const table = useRef<HTMLDivElement>(null);
  /** The middle of the view, in the world, and how far in it is. */
  const shot = useRef<Shot>({ x: world.w / 2, y: world.h / 2, z: 1 });
  const raf = useRef(0);
  /** What it was last sent to, to go back to when the window changes size. */
  const target = useRef<(() => Shot) | null>(null);
  const latest = useRef({ spots, onLook });
  useEffect(() => {
    latest.current = { spots, onLook };
  });

  const size = () => ({ w: view.current?.clientWidth ?? 1, h: view.current?.clientHeight ?? 1 });
  const fit = useCallback(() => {
    const { w, h } = size();
    return Math.min(w / world.w, h / world.h);
  }, [world]);

  const paint = useCallback(() => {
    const el = table.current;
    if (!el) return;
    const { w, h } = size();
    const { x, y, z } = shot.current;
    el.style.transform = `translate(${w / 2 - x * z}px, ${h / 2 - y * z}px) scale(${z})`;
    el.style.setProperty('--z', String(z));
  }, []);

  const fly = useCallback(
    (to: Shot) => {
      cancelAnimationFrame(raf.current);
      const el = table.current;
      const from = { ...shot.current };
      if (reduced || document.hidden) {
        shot.current = to;
        return paint();
      }
      const { w } = size();
      // Between two close things it draws back on the way, further the further apart they are.
      const apart = (Math.hypot(to.x - from.x, to.y - from.y) * Math.min(from.z, to.z)) / w;
      const back = from.z > fit() * 1.2 && to.z > fit() * 1.2 ? Math.min(0.55, apart * 0.35) : 0;
      let start = 0;
      if (el) el.style.willChange = 'transform';
      const frame = (now: number) => {
        start ||= now;
        const t = Math.min(1, (now - start) / FLIGHT);
        const k = ease(t);
        const z = Math.exp(Math.log(from.z) + (Math.log(to.z) - Math.log(from.z)) * k);
        // Coming closer, it heads for one point, so the thing it's going to never swings away first.
        const along = Math.abs(to.z - from.z) < 0.01 * from.z || back ? k : (1 / from.z - 1 / z) / (1 / from.z - 1 / to.z);
        shot.current = { x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along, z: z * (1 - back * Math.sin(Math.PI * k)) };
        paint();
        if (t < 1) raf.current = requestAnimationFrame(frame);
        // Drawn again at its new size, so type is sharp.
        else if (el) el.style.willChange = '';
      };
      raf.current = requestAnimationFrame(frame);
    },
    [fit, paint, reduced],
  );

  const go = useCallback(
    (where: () => Shot) => {
      target.current = where;
      fly(where());
    },
    [fly],
  );
  const home = useCallback(() => go(() => ({ x: world.w / 2, y: world.h / 2, z: fit() })), [go, fit, world]);
  const frame = useCallback(
    (r: Rect, closest = Infinity) =>
      go(() => {
        const { w, h } = size();
        return { x: r.x + r.w / 2, y: r.y + r.h / 2, z: Math.min(closest, (w - margin * 2) / r.w, (h - margin * 2) / r.h) };
      }),
    [go, margin],
  );

  useLayoutEffect(() => {
    const el = view.current;
    if (!el) return;
    const size = () => {
      cancelAnimationFrame(raf.current);
      shot.current = target.current?.() ?? { x: world.w / 2, y: world.h / 2, z: fit() };
      paint();
    };
    const watch = new ResizeObserver(size);
    watch.observe(el);
    size();
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [fit, paint, world]);

  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const fingers = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let settle = 0;

    /** Keeps the table in view: the closer it is, the further it can go. */
    const hold = () => {
      const { w, h } = { w: el.clientWidth, h: el.clientHeight };
      const s = shot.current;
      s.z = clamp(s.z, fit(), 12);
      const rx = Math.max(0, world.w / 2 - w / 2 / s.z);
      const ry = Math.max(0, world.h / 2 - h / 2 / s.z);
      s.x = clamp(s.x, world.w / 2 - rx, world.w / 2 + rx);
      s.y = clamp(s.y, world.h / 2 - ry, world.h / 2 + ry);
      paint();
    };
    const take = () => {
      cancelAnimationFrame(raf.current);
      if (table.current) table.current.style.willChange = '';
      const now = { ...shot.current };
      target.current = () => ({ ...now, z: Math.max(now.z, fit()) });
    };
    /** Once it's still, says what fills the view, if anything does. */
    const look = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        const now = { ...shot.current };
        target.current = now.z <= fit() * 1.02 ? null : () => now;
        const { x, y, z } = now;
        const found = latest.current.spots.find(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && Math.max((r.w * z) / el.clientWidth, (r.h * z) / el.clientHeight) > 0.5);
        latest.current.onLook(found?.id ?? null);
      }, 180);
    };
    const zoom = (by: number, cx: number, cy: number) => {
      const box = el.getBoundingClientRect();
      const dx = cx - box.left - box.width / 2;
      const dy = cy - box.top - box.height / 2;
      const s = shot.current;
      const z = clamp(s.z * by, fit(), 12);
      s.x += dx / s.z - dx / z;
      s.y += dy / s.z - dy / z;
      s.z = z;
      hold();
    };

    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      take();
      zoom(Math.exp(-clamp(e.deltaY, -80, 80) * (e.ctrlKey ? 0.01 : 0.0035)), e.clientX, e.clientY);
      look();
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!fingers.size) moved = 0;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const move = (e: PointerEvent) => {
      const was = fingers.get(e.pointerId);
      if (!was) return;
      const others = [...fingers].filter(([id]) => id !== e.pointerId).map(([, p]) => p);
      moved += Math.hypot(e.clientX - was.x, e.clientY - was.y);
      if (moved > 6) {
        take();
        if (others.length) {
          const o = others[0];
          zoom(Math.hypot(e.clientX - o.x, e.clientY - o.y) / Math.max(1, Math.hypot(was.x - o.x, was.y - o.y)), (e.clientX + o.x) / 2, (e.clientY + o.y) / 2);
        } else {
          shot.current.x -= (e.clientX - was.x) / shot.current.z;
          shot.current.y -= (e.clientY - was.y) / shot.current.z;
          hold();
        }
      }
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const up = (e: PointerEvent) => {
      if (fingers.delete(e.pointerId) && moved > 6 && !fingers.size) look();
    };
    // Letting go after a drag isn't a press.
    const click = (e: MouseEvent) => {
      if (moved <= 6) return;
      e.preventDefault();
      e.stopPropagation();
      moved = 0;
    };
    const noDrag = (e: DragEvent) => e.preventDefault();
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('pointerdown', down);
    el.addEventListener('click', click, true);
    el.addEventListener('dragstart', noDrag);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.clearTimeout(settle);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('click', click, true);
      el.removeEventListener('dragstart', noDrag);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [fit, paint, world]);

  return { view, table, home, frame };
}
