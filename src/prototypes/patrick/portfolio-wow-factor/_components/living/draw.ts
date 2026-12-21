import { useEffect, useRef, type RefObject } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';

/** In a canvas preview, everything is shown finished and nothing moves. */
export const embedded = typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed';
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Sheet = { ctx: CanvasRenderingContext2D; w: number; h: number; ink: string; now: number; still: boolean };

/** Draws a canvas at the size it's laid out, in the page's ink: when `draw` changes, when it's resized or the page goes dark,
 *  and on from there for as long as `draw` says it's still moving and it can be seen. */
export function useCanvas(ref: RefObject<HTMLCanvasElement | null>, draw: (sheet: Sheet) => boolean) {
  const latest = useRef(draw);
  const wake = useRef<() => void>(() => {});
  const still = useReduced() || embedded;
  useEffect(() => {
    latest.current = draw;
    wake.current();
  });
  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    let raf = 0;
    let seen = embedded;
    const frame = (now: number) => {
      raf = 0;
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      if (!w || !h) return;
      const dpr = Math.max(embedded ? 2 : 1, Math.min(2, window.devicePixelRatio || 1));
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (latest.current({ ctx, w, h, ink: getComputedStyle(el).color, now, still }) && seen) go();
    };
    const go = () => void (raf ||= requestAnimationFrame(frame));
    wake.current = go;
    const size = new ResizeObserver(go);
    size.observe(el);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) go();
    });
    watch.observe(el);
    const theme = new MutationObserver(go);
    const themed = el.closest('[data-color-mode]');
    if (themed) theme.observe(themed, { attributes: true });
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      watch.disconnect();
      theme.disconnect();
      wake.current = () => {};
    };
  }, [ref, still]);
}
