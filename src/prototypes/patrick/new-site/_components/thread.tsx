import { useEffect, useRef, type ReactNode } from 'react';
import { scrollParent, useReduced } from '@/systems/paper/components/theme-hooks';
import styles from './letter.module.css';

// Ariadne's thread, down the margin of the page. It leaves the labyrinth by its door at the top, and is let out as the page is read, a
// ball of it at its end. It passes behind each drawing in the margin, as a thread through beads, and at the bottom it's let go where the
// wings take off. It goes wherever the page has a `data-knot`, in the order they come, and only on a page wide enough to have a margin.

type P = [number, number];

export function Thread({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const shown = useRef<SVGPathElement>(null);
  const ball = useRef<SVGGElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const [el, path, reveal, head, art] = [root.current, line.current, shown.current, ball.current, svg.current];
    if (!el || !path || !reveal || !head || !art) return;
    const embedded = document.documentElement.dataset.previewSurface === 'embed';
    const still = reduced || embedded;
    const scroller = scrollParent(el);
    let samples: P[] = [];
    let total = 0;
    let raf = 0;
    let [shownTo, want] = [0, 0];

    const lay = () => {
      const base = el.getBoundingClientRect();
      art.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
      const knots = [...el.querySelectorAll<HTMLElement>('[data-knot]')].filter(k => k.offsetParent).map((k): P => {
        const b = k.getBoundingClientRect();
        return [b.left - base.left + b.width / 2, b.top - base.top + b.height / 2];
      });
      if (knots.length < 2) return path.setAttribute('d', '');
      // From the door it drops a little, then turns for the margin, and between beads it wanders, left and right in turn.
      const [door, ...rest] = knots;
      const points: P[] = [door, [door[0], door[1] + 40]];
      let prev = points[1];
      rest.forEach((k, i) => {
        const mid: P = [(prev[0] + k[0]) / 2 + (i % 2 ? 26 : -26), (prev[1] + k[1]) / 2];
        if (i) points.push(mid);
        points.push(k);
        prev = k;
      });
      let d = `M ${points[0][0]} ${points[0][1]}`;
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1], points[i]];
        const dy = (b[1] - a[1]) * 0.5;
        d += ` C ${a[0]} ${a[1] + dy} ${b[0]} ${b[1] - dy} ${b[0]} ${b[1]}`;
      }
      path.setAttribute('d', d);
      reveal.setAttribute('d', d);
      total = path.getTotalLength();
      samples = Array.from({ length: 400 }, (_, i) => {
        const p = path.getPointAtLength((i / 399) * total);
        return [p.x, p.y];
      });
      read();
      if (still) shownTo = want = total;
      draw();
    };

    const read = () => {
      if (still || !samples.length) return;
      // As far as the reader has come, three fifths of the way down the window.
      const y = window.innerHeight * 0.62 - el.getBoundingClientRect().top;
      let i = 0;
      while (i < samples.length - 1 && samples[i + 1][1] <= y) i++;
      want = (i / (samples.length - 1)) * total;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const draw = () => {
      reveal.style.strokeDasharray = `${shownTo} ${total + 10}`;
      const i = Math.round((shownTo / Math.max(1, total)) * (samples.length - 1));
      const [x, y] = samples[i] ?? [0, 0];
      head.setAttribute('transform', `translate(${x} ${y}) rotate(${shownTo * 0.9})`);
      head.style.opacity = shownTo > 2 && shownTo < total - 2 ? '1' : '0';
    };

    let then = 0;
    const tick = (now: number) => {
      raf = 0;
      const dt = then ? Math.min(50, now - then) / 1000 : 0.016;
      then = now;
      // Let out at the pace of reading, and wound back faster.
      shownTo += (want - shownTo) * (1 - Math.exp(-dt * (want > shownTo ? 3 : 6)));
      draw();
      if (Math.abs(want - shownTo) > 0.5) raf = requestAnimationFrame(tick);
      else then = 0;
    };

    const size = new ResizeObserver(lay);
    size.observe(el);
    // Pictures and type arrive late and move the beads.
    const settle = window.setTimeout(lay, 1200);
    if (!still) scroller.addEventListener('scroll', read, { passive: true });
    return () => {
      size.disconnect();
      window.clearTimeout(settle);
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', read);
    };
  }, [reduced]);

  return (
    <div ref={root} className="relative">
      <svg ref={svg} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden size-full overflow-visible text-(--pen) lg:block">
        <defs>
          <mask id="thread-shown" maskUnits="userSpaceOnUse">
            <path ref={shown} fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" />
          </mask>
        </defs>
        <path ref={line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="0.5 6.5" mask="url(#thread-shown)" opacity="0.8" />
        <g ref={ball} className={styles.ball}>
          <circle r="6.5" fill="var(--stock)" stroke="currentColor" strokeWidth="1" />
          <path d="M -5 -2 Q 0 -6 5 -2 M -5.5 1.5 Q 0 -2.5 5.5 1.5 M -4 4.5 Q 0 1.5 4 4.5" fill="none" stroke="currentColor" strokeWidth="0.75" />
        </g>
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}
