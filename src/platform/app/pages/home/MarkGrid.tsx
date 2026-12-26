// The front page's backdrop: a grid of dots that glows out from Design Studio's mark, which is hidden in it beside the
// words (over them on a narrow page), and fades to nothing before it has an edge. The mark's dots are barely larger than
// the rest, since people work from this page. The pointer carries a little of the grid with it, and the dots part around
// it. As it comes to the mark, the mark's dots come up one by one, each in its own time, and shimmer while it's near, and
// the cursor leans toward it. The mark shows itself once, faintly, as the page opens. With reduced motion it stays still.
//
// Drawn on a canvas because it's thousands of dots, and only while something moves. It goes around the
// words, in a positioned `isolate` section, which is the area it fills and answers to.
import { useEffect, useRef, type ReactNode } from 'react';

type Pt = readonly [number, number];
/** The mark in its own units, from its middle: three pixels, 5 wide and 7 apart, and the cursor's corners. */
const PIXELS: readonly Pt[] = [
  [-3.5, -3.5],
  [3.5, -3.5],
  [3.5, 3.5],
];
const CURSOR: readonly Pt[] = [
  [-0.5, 0.5],
  [-7.5, 2.5],
  [-4, 4],
  [-2.5, 7.5],
];
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** How far into the cursor a place is, or how far out of it, below zero. */
function inCursor(x: number, y: number) {
  let inside = false;
  let edge = Infinity;
  for (let i = 0, j = CURSOR.length - 1; i < CURSOR.length; j = i++) {
    const [[ax, ay], [bx, by]] = [CURSOR[i]!, CURSOR[j]!];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2));
    edge = Math.min(edge, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
  }
  return inside ? edge : -edge;
}
/** How much of the mark is at a place, from 0 to 1, with its cursor moved by `lean`. */
function markAt(x: number, y: number, lean: { x: number; y: number }) {
  let most = clamp(0.85 + inCursor(x - lean.x, y - lean.y));
  for (const [px, py] of PIXELS) most = Math.max(most, clamp(3 - Math.max(Math.abs(x - px), Math.abs(y - py))));
  return most;
}

/** A dot's size, and how strong the grid is. `rest` and `awake` are what the mark's dots add, as a part of the space between. */
const LOOK = { dot: 1.5, faint: 0.5, rest: 0.08, awake: 0.4 };
/** In dots: how far the grid reaches from the mark (`short` toward words under it), and how far a pointer lights and parts it. */
const REACH = { across: 27, down: 15, short: 8, light: 9, part: 5 };
/** In seconds, when the mark shows itself as the page opens, and how much of it. */
const OPENS = { after: 0.5, lasts: 2.2, reaches: 0.55 };
/** The mark's box, in dots. Its size on the page (the span below) sets the space between them. */
const ACROSS = 15;
/** What the grid stays quiet under, so it doesn't stir around a search being typed in. */
const CONTROLS = 'a, button, input, label, [cmdk-root], [role=dialog]';
/** A number from 0 to 1 that's always the same for a dot, so each keeps its own time. */
const own = (col: number, row: number) => {
  const v = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export function MarkGrid({ children }: { /** The words the mark stands beside, or over. */ children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const spot = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const page = el.parentElement!;
    const ctx = el.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: 0, y: 0, on: 0, over: false };
    const lean = { x: 0, y: 0 };
    let lit = new Float32Array(0);
    let ring: { x: number; y: number; age: number } | null = null;
    let open = 0;
    let raf = 0;
    let then = 0;
    const draw = (time: number) => {
      raf = 0;
      const dt = Math.min(32, then ? time - then : 16) / 1000;
      then = time;
      const area = el.getBoundingClientRect();
      const [w, h] = [area.width, area.height];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = getComputedStyle(el).color;
      let busy = 0;
      const toward = (from: number, to: number, k: number) => {
        const go = (to - from) * (still ? 1 : 1 - Math.exp(-dt * k));
        busy = Math.max(busy, Math.abs(go));
        return from + go;
      };
      pointer.on = toward(pointer.on, pointer.over ? 1 : 0, 8);
      if (ring && (ring.age += dt) > 1) ring = null;
      if (open < OPENS.after + OPENS.lasts) open += dt;
      const glimpse = still ? 0 : OPENS.reaches * Math.sin(Math.PI * clamp((open - OPENS.after) / OPENS.lasts)) ** 2;
      if (ring || open < OPENS.after + OPENS.lasts) busy = 1;

      // The mark's middle, between dots, so each of its pixels is a whole number of them.
      const box = spot.current!.getBoundingClientRect();
      const step = box.width / ACROSS;
      // Where the page has no room beside the words, the mark stands over them.
      const over = Math.abs(box.left + box.width / 2 - area.left - w / 2) < box.width;
      const across = Math.ceil(w / 2 / step);
      const onto = (v: number, from: number) => from + (Math.round((v - from) / step - 0.5) + 0.5) * step;
      const [cx, cy] = [
        onto(box.left + box.width / 2 - area.left, w / 2),
        onto(box.top + box.height / 2 - area.top, step / 2),
      ];
      const [px, py] = [pointer.x - cx, pointer.y - cy];
      const far = Math.hypot(px, py) || 1;
      const drawn = still ? 0 : pointer.on * clamp(1.6 - far / (step * 22)) * Math.min(1, far / 40) * 1.4;
      lean.x = toward(lean.x, (px / far) * drawn, 6);
      lean.y = toward(lean.y, (py / far) * drawn, 6);

      const [cols, rows] = [across * 2 + 1, Math.ceil(h / step)];
      if (lit.length !== cols * rows) lit = new Float32Array(cols * rows);
      let awake = 0;
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols; col++) {
          const [x, y] = [w / 2 + (col - across) * step, step / 2 + row * step];
          const its = own(col - across, row);
          const [ux, uy] = [(x - cx) / step, (y - cy) / step];
          const mark = Math.abs(ux) < 11 && Math.abs(uy) < 11 ? markAt(ux, uy, lean) : 0;
          const [ax, ay] = [x - pointer.x, y - pointer.y];
          const away = Math.hypot(ax, ay);
          // The mark answers from further off than the grid does.
          let want = pointer.on * 0.16 * Math.exp(-((away / (step * 3)) ** 2));
          if (mark) want = Math.max(want, pointer.on * Math.exp(-((away / (step * 17)) ** 3)), glimpse);
          if (ring)
            want = Math.max(
              want,
              (mark ? 0.8 : 0.25) *
                (1 - ring.age) *
                Math.exp(-(((Math.hypot(x - ring.x, y - ring.y) - ring.age * 560) / 34) ** 2)),
            );
          const i = row * cols + col;
          lit[i] = toward(lit[i]!, want, want > lit[i]! ? 2.2 + its * its * 12 : 1.2 + its * 2.4);
          if (mark) awake = Math.max(awake, lit[i]!);
          const on = still ? lit[i]! : lit[i]! * (1 - 0.16 * (1 + Math.sin(time / 620 + its * 6.3)) * mark);
          const glow = Math.exp(
            -(((x - cx) / (step * REACH.across)) ** 2) -
              ((y - cy) / (step * (over && y > cy ? REACH.short : REACH.down))) ** 2,
          );
          const light = pointer.on * 0.5 * Math.exp(-((away / (step * REACH.light)) ** 2));
          const shown = Math.max(glow, light) * clamp((h - y) / 90);
          const alpha = Math.max(
            (LOOK.faint * (0.75 + its * 0.25) + on * 0.3) * shown,
            mark * (LOOK.faint + on * 0.3) * Math.max(shown, on),
          );
          if (alpha < 0.012) continue;
          const s = LOOK.dot + step * Math.max(mark * (LOOK.rest + on * LOOK.awake), on * 0.4 * (1 - mark));
          // It parts around the pointer, most a little way out from it.
          const near = away / (step * REACH.part);
          const part = still ? 0 : pointer.on * step * 0.5 * near * Math.exp(1 - near * near) * (1 - mark * 0.7);
          ctx.globalAlpha = alpha;
          ctx.fillRect(x + (ax / (away || 1)) * part - s / 2, y + (ay / (away || 1)) * part - s / 2, s, s);
        }
      // It shimmers for as long as any of the mark is awake.
      if (!still && awake > 0.02) busy = 1;
      if (busy > 0.002) raf = requestAnimationFrame(draw);
      else then = 0;
    };
    const go = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const place = (e: PointerEvent) => {
      const area = el.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - area.left, y: e.clientY - area.top });
      return pointer.y > 0 && pointer.y < area.height;
    };
    const onPage = ({ target }: PointerEvent) =>
      target instanceof Element && page.contains(target) && !target.closest(CONTROLS);
    const move = (e: PointerEvent) => {
      if (still || e.pointerType !== 'mouse') return;
      const was = pointer.over;
      // Over a control, or anything on top of the page, it leaves the pointer to that.
      const inside = place(e);
      pointer.over = inside && onPage(e);
      if (was || pointer.over) go();
    };
    const press = (e: PointerEvent) => {
      if (still || !onPage(e)) return;
      place(e);
      ring = { x: pointer.x, y: pointer.y, age: 0 };
      go();
    };
    const leave = () => {
      pointer.over = false;
      go();
    };
    const size = new ResizeObserver(go);
    size.observe(el);
    // The color comes from the page, so the theme changing redraws it.
    const theme = new MutationObserver(go);
    theme.observe(document.documentElement, { attributes: true });
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', press);
    document.documentElement.addEventListener('pointerleave', leave);
    go();
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);
  return (
    <>
      <canvas ref={canvas} aria-hidden className='pointer-events-none absolute inset-0 -z-10 size-full' />
      <div className='relative flex w-full flex-col items-center'>
        <span
          ref={spot}
          aria-hidden
          className='pointer-events-none mb-8 size-[120px] shrink-0 min-[1200px]:absolute min-[1200px]:top-1/2 min-[1200px]:left-[calc(75%+150px)] min-[1200px]:mb-0 min-[1200px]:size-[180px] min-[1200px]:-translate-1/2'
        />
        {children}
      </div>
    </>
  );
}
