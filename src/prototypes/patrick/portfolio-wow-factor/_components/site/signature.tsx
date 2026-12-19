import { useCallback, useEffect, useId, useRef } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import signature from '../../assets/about/signature.png';

// His signature, written rather than placed. The ink is his own: these are only the lines the pen took, in the order it took them, and they
// uncover it. It signs itself when the letter is read to the end. Move over it and it's written again, as far and as fast as your hand goes.

const strokes: [number, number][][] = [
  [[44, 156], [68, 163], [95, 153], [122, 126], [140, 101], [160, 88], [182, 103], [190, 135], [172, 166], [134, 189]],
  [[138, 106], [131, 150], [124, 200], [122, 268]],
  [[236, 216], [216, 232], [212, 246], [232, 234], [242, 250], [263, 263], [286, 247], [305, 203], [321, 152], [332, 113]],
  [[332, 113], [321, 152], [307, 205], [311, 250], [329, 268], [355, 250], [378, 212], [390, 188], [397, 216], [392, 240], [399, 258], [417, 263], [442, 250], [462, 212], [480, 172]],
  [[480, 172], [465, 215], [465, 250], [485, 273], [510, 271]],
  [[543, 208], [522, 226], [514, 254], [528, 272], [549, 262], [572, 225], [592, 178], [612, 140]],
  [[612, 140], [590, 190], [584, 230], [584, 267]],
  [[606, 212], [589, 241], [612, 258], [640, 264], [669, 266]],
  [[270, 161], [340, 156], [405, 153]],
  [[491, 106], [520, 104]],
];
/** A smooth line through every point. */
const through = (p: [number, number][]) =>
  p.slice(1).reduce((d, q, i) => {
    const a = p[i - 1] ?? p[i];
    const b = p[i];
    const z = p[i + 2] ?? q;
    const r = (n: number) => n.toFixed(1);
    return `${d}C${r(b[0] + (q[0] - a[0]) / 6)} ${r(b[1] + (q[1] - a[1]) / 6)} ${r(q[0] - (z[0] - b[0]) / 6)} ${r(q[1] - (z[1] - b[1]) / 6)} ${q[0]} ${q[1]}`;
  }, `M${p[0][0]} ${p[0][1]}`);

/** How long it takes to sign, in ms, and how far a hand travels to do it, in widths of the signature. */
const SIGN = 2400;
const REACH = 2.2;
/** Between two strokes the pen is off the page for as long as it'd take to draw this much. */
const LIFT = 46;

export function Signature() {
  const id = useId();
  const reduced = useReduced();
  const root = useRef<HTMLButtonElement>(null);
  const lines = useRef<(SVGPathElement | null)[]>([]);
  const at = useRef(1);
  const raf = useRef(0);
  const hand = useRef<{ x: number; y: number } | null>(null);

  const show = useCallback((t: number) => {
    at.current = Math.max(0, Math.min(1, t));
    const long = lines.current.map(l => l?.getTotalLength() ?? 0);
    let left = at.current * (long.reduce((a, b) => a + b, 0) + LIFT * (long.length - 1));
    lines.current.forEach((l, i) => {
      if (!l) return;
      const drawn = Math.max(0, Math.min(long[i], left));
      l.style.visibility = drawn > 0 ? 'visible' : 'hidden';
      l.style.strokeDasharray = drawn >= long[i] ? 'none' : `${drawn} ${long[i] + 40}`;
      left -= long[i] + LIFT;
    });
  }, []);
  /** Carries on from wherever it is to the end. */
  const write = useCallback(() => {
    cancelAnimationFrame(raf.current);
    let last = performance.now();
    const step = (now: number) => {
      show(at.current + (now - last) / SIGN);
      last = now;
      if (at.current < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [show]);

  useEffect(() => {
    const el = root.current;
    if (!el || reduced || document.documentElement.dataset.previewSurface === 'embed') return;
    show(0);
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        watch.disconnect();
        write();
      },
      { threshold: 0.9 },
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf.current);
      show(1);
    };
  }, [reduced, show, write]);

  return (
    <button
      ref={root}
      type="button"
      aria-label="Patrick, signed. Sign it again"
      onClick={e => {
        // A press from the keyboard or a finger signs it again. A mouse already is.
        if (hand.current && e.detail) return;
        show(0);
        write();
      }}
      onPointerEnter={e => {
        if (e.pointerType !== 'mouse') return;
        cancelAnimationFrame(raf.current);
        hand.current = { x: e.clientX, y: e.clientY };
        if (at.current >= 1) show(0);
      }}
      onPointerMove={e => {
        const from = hand.current;
        if (!from) return;
        show(at.current + Math.hypot(e.clientX - from.x, e.clientY - from.y) / (e.currentTarget.offsetWidth * REACH));
        hand.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerLeave={() => {
        if (!hand.current) return;
        hand.current = null;
        write();
      }}
      className="-ml-3 block w-64 cursor-crosshair md:w-[20rem]"
    >
      <svg viewBox="10 60 680 240" className="block w-full" aria-hidden="true">
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="764" height="376">
          {strokes.map((s, i) => <path key={i} ref={el => void (lines.current[i] = el)} d={through(s)} fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" />)}
        </mask>
        <image href={signature} width="764" height="376" mask={`url(#${id})`} className="dark:invert" />
      </svg>
    </button>
  );
}
