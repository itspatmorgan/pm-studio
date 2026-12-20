import { useEffect, useRef } from 'react';
import { useInk, type Ink } from '../ink';
import { useDark, usePhone, useReduced } from '../theme-hooks';

// What every one of these drawings stands on: a canvas as large as its frame, drawn only while it's seen, that knows where the pointer
// is and how far along its opening it is. The canvas goes past its frame above and below, so nothing that flies off is cut short. A drawing says what it's made of once, and then what one frame of it looks like.

export type Frame = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Seconds, since it began and since the last frame. Both are nothing where it's held still. */
  t: number;
  dt: number;
  /** From 0 to 1 over its opening, which starts once most of it is in the window. */
  open: number;
  pointer: { x: number; y: number; vx: number; vy: number; on: boolean };
  still: boolean;
};
/** How far past. */
const ROOM = 96;
/** What the canvas wears. Its frame is the nearest thing that's positioned, and takes the pointer for it. */
export const sheet = { className: 'pointer-events-none absolute inset-x-0 w-full', style: { top: -ROOM, height: `calc(100% + ${ROOM * 2}px)` } };
export type Scene = (at: { colors: Ink; dark: boolean; phone: boolean }) => (f: Frame) => void;

const embedded = document.documentElement.dataset.previewSurface === 'embed';
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** How much of the way to go this frame, to be most of the way there in `s` seconds. */
export const toward = (dt: number, s: number) => 1 - Math.exp(-dt / s);

/** `scene` stays the same from one render to the next, so it's written outside the component. */
export function useStage(scene: Scene, seconds = 2.4) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(canvasRef);
  const phone = usePhone();
  const still = useReduced() || embedded;
  const colors = useInk(dark);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const frame = canvas?.parentElement;
    if (!canvas || !ctx || !frame) return;
    // A drawing set small, in a margin, is drawn as it is on a phone.
    const draw = scene({ colors, dark, phone: phone || frame.offsetWidth < 480 });
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, on: false };
    let [raf, then, t, open] = [0, 0, 0, still ? 1 : 0];
    let [seen, most] = [false, false];
    const render = (now: number) => {
      raf = 0;
      const dt = still || !then ? 0 : Math.min(40, now - then) / 1000;
      then = now;
      t += dt;
      if (most) open = clamp(open + dt / seconds);
      const [w, h] = [frame.offsetWidth, frame.offsetHeight];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round((h + ROOM * 2) * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round((h + ROOM * 2) * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, ROOM * dpr);
      ctx.clearRect(0, -ROOM, w, h + ROOM * 2);
      ctx.strokeStyle = colors.ink;
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.lineWidth = 1;
      if (w && h) draw({ ctx, w, h, t, dt, open, pointer, still });
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;
      if (seen && !still) raf = requestAnimationFrame(render);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    const point = (e: PointerEvent) => {
      const box = frame.getBoundingClientRect();
      const [x, y] = [e.clientX - box.left, e.clientY - box.top];
      if (pointer.on) {
        pointer.vx = mix(pointer.vx, x - pointer.x, 0.5);
        pointer.vy = mix(pointer.vy, y - pointer.y, 0.5);
      }
      Object.assign(pointer, { x, y, on: true });
    };
    const leave = () => void (pointer.on = false);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      most ||= e.intersectionRatio > 0.6;
      if (!seen) then = 0;
      else wake();
    }, { threshold: [0, 0.61] });
    const size = new ResizeObserver(wake);
    watch.observe(frame);
    size.observe(frame);
    frame.addEventListener('pointermove', point);
    frame.addEventListener('pointerdown', point);
    frame.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      size.disconnect();
      frame.removeEventListener('pointermove', point);
      frame.removeEventListener('pointerdown', point);
      frame.removeEventListener('pointerleave', leave);
    };
  }, [scene, seconds, colors, dark, phone, still]);
  return canvasRef;
}
