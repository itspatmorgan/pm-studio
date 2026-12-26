import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Chips, Home, Line, NAME, Search, useSearch, type Whose } from './parts';
import { useWidth } from './use-width';
import styles from './home.module.css';

// Home as it's laid out today, on a quiet grid of dots that's clear around the words. Design Studio's mark is hidden in the
// grid beside them: its dots are barely larger than the rest. They grow as the pointer comes to that side, the nearest first,
// and the mark's cursor leans toward the pointer. It shows itself once, faintly, as the page opens.

type Pt = readonly [number, number];
/** The mark in its own units, from its middle: three pixels, 5 wide and 7 apart, and the cursor's corners. */
const PIXELS: readonly Pt[] = [[-3.5, -3.5], [3.5, -3.5], [3.5, 3.5]];
const CURSOR: readonly Pt[] = [[-0.5, 0.5], [-7.5, 2.5], [-4, 4], [-2.5, 7.5]];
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

const LOOK = { dot: 1.5, faint: 0.36, /** The mark's dots at rest, and awake, as a part of the space between dots. */ rest: 0.07, awake: 0.4 };
const OPENS = { after: 0.5, lasts: 2.2, reaches: 0.55 };

function HiddenGrid({ step, unit, spot, clear, called }: { step: number; /** How many dots one of the mark's units is. */ unit: number; spot: RefObject<HTMLElement | null>; clear: RefObject<HTMLElement | null>; /** Its name is pointed at. */ called: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const now = useRef({ step, unit, called });
  const wake = useRef(() => {});
  useEffect(() => {
    now.current = { step, unit, called };
    wake.current();
  });
  useEffect(() => {
    const el = canvas.current!;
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
      const { step, unit, called } = now.current;
      const own = el.getBoundingClientRect();
      const [w, h] = [own.width, own.height];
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
      const across = Math.ceil(w / 2 / step);
      const onto = (v: number, from: number) => from + (Math.round((v - from) / step - 0.5) + 0.5) * step;
      const [cx, cy] = [onto(box.left + box.width / 2 - own.left, w / 2), onto(box.top + box.height / 2 - own.top, step / 2)];
      const size = step * unit;
      const [px, py] = [pointer.x - cx, pointer.y - cy];
      const far = Math.hypot(px, py) || 1;
      const drawn = still ? 0 : pointer.on * clamp(1.6 - far / (size * 22)) * Math.min(1, far / 40) * 1.4;
      lean.x = toward(lean.x, (px / far) * drawn, 6);
      lean.y = toward(lean.y, (py / far) * drawn, 6);

      const words = clear.current!.getBoundingClientRect();
      const [cols, rows] = [across * 2 + 1, Math.ceil(h / step)];
      if (lit.length !== cols * rows) lit = new Float32Array(cols * rows);
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols; col++) {
          const [x, y] = [w / 2 + (col - across) * step, step / 2 + row * step];
          const [dx, dy] = [Math.max(words.left - own.left - x, 0, x - (words.right - own.left)), Math.max(words.top - own.top - y, 0, y - (words.bottom - own.top))];
          const shown = clamp((h - y) / 90) * clamp((Math.hypot(dx, dy) - 12) / 110);
          const [ux, uy] = [(x - cx) / size, (y - cy) / size];
          const mark = Math.abs(ux) < 11 && Math.abs(uy) < 11 ? markAt(ux, uy, lean) : 0;
          const away = (x - pointer.x) ** 2 + (y - pointer.y) ** 2;
          // The grid answers only close by, and softly. The mark answers from further off.
          let want = pointer.on * 0.3 * Math.exp(-away / (step * 3) ** 2);
          if (mark) want = Math.max(want, pointer.on * Math.exp(-((away / (size * 17) ** 2) ** 1.5)), called ? 1 : 0, glimpse);
          if (ring) want = Math.max(want, (mark ? 0.8 : 0.3) * (1 - ring.age) * Math.exp(-(((Math.hypot(x - ring.x, y - ring.y) - ring.age * 560) / 34) ** 2)));
          const i = row * cols + col;
          lit[i] = toward(lit[i]!, want, want > lit[i]! ? 9 : 2.6);
          const on = lit[i]!;
          const s = LOOK.dot + step * Math.max(mark * (LOOK.rest + on * LOOK.awake), on * 0.4 * (1 - mark));
          const alpha = Math.max((LOOK.faint + on * 0.3) * shown, mark * (LOOK.faint + 0.06 + on * 0.36) * Math.max(shown, on, 0.4));
          if (alpha < 0.01) continue;
          ctx.globalAlpha = alpha;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      if (busy > 0.002) raf = requestAnimationFrame(draw);
      else then = 0;
    };
    const go = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    wake.current = go;
    const place = (e: PointerEvent) => {
      const own = el.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - own.left, y: e.clientY - own.top });
      return pointer.y > 0 && pointer.y < own.height;
    };
    const move = (e: PointerEvent) => {
      if (still || e.pointerType !== 'mouse') return;
      const was = pointer.over;
      pointer.over = place(e);
      if (was || pointer.over) go();
    };
    const press = (e: PointerEvent) => {
      if (still || !place(e) || (e.target as Element).closest('a, label')) return;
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
  }, [spot, clear]);
  return <canvas ref={canvas} aria-hidden='true' className={styles.field} />;
}

export function HiddenMark({ large = false }: { /** Twice the size, running off the edge of the page. */ large?: boolean }) {
  const [words, setWords] = useSearch();
  const [pointed, setPointed] = useState<Whose | null>(null);
  const [spot, clear] = [useRef<HTMLSpanElement>(null), useRef<HTMLDivElement>(null)];
  const beside = useWidth() >= 1100;
  const step = beside ? 12 : 8;
  const unit = large && beside ? 2 : 1;
  const wide = step * unit * 15;
  return (
    <Home>
      <section className={`${styles.grid} ${styles.centered} ${styles.quiet}`}>
        <HiddenGrid step={step} unit={unit} spot={spot} clear={clear} called={pointed === 'studio'} />
        <span ref={spot} aria-hidden='true' className={`${styles.hidden} ${large ? styles.cropped : ''}`} style={{ '--wide': `${wide}px` } as CSSProperties} />
        <div ref={clear} className={styles.stack}>
          <h1 className={styles.title}>{NAME}</h1>
          <Line onPoint={setPointed} />
          <Search value={words} onChange={setWords} />
          <Chips words={words} />
        </div>
      </section>
    </Home>
  );
}
