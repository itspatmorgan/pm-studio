import { useEffect, useRef, type RefObject } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { scrollParent } from '../work';
import { clamp, embedded } from './draw';
import styles from './living.module.css';

// One line draws the whole book. It's the same line that winds into the portrait: it leaves the last turn, runs down the page,
// and is the line each figure stands on, the sieve's, the switch's, the limit's, the rooftops', until it closes on the mark.
// Figures don't draw it. They say where they need it with `data-pen`, in the order of the page, and it finds its way between.

type End = { x: number; y: number; dx: number; dy: number };
type Stretch = { from: End; path: string; to: End; pull: number };

/** A bend of at most `pull` at each end, kept on the page. */
function bend(a: End, b: End, pull: number, next: number, width: number) {
  const far = Math.hypot(b.x - a.x, b.y - a.y);
  const [k, l] = [Math.min(pull, far * 0.6), Math.min(next, far * 0.6)];
  const x = (v: number) => clamp(v, 10, width - 10).toFixed(1);
  return `C${x(a.x + a.dx * k)} ${(a.y + a.dy * k).toFixed(1)} ${x(b.x - b.dx * l)} ${(b.y - b.dy * l).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

function stretch(el: HTMLElement, x: number, y: number, w: number, h: number): Stretch {
  const pull = Number(el.dataset.pull ?? 220);
  const mid = y + h / 2;
  const right = { x: x + w, y: mid, dx: 1, dy: 0 };
  const left = { x, y: mid, dx: -1, dy: 0 };
  switch (el.dataset.pen) {
    case 'start':
      // The portrait's last turn, at its foot, heading left.
      return { from: { x: x + w / 2, y: y + h - 2, dx: -1, dy: 0 }, path: '', to: { x: x + w / 2, y: y + h - 2, dx: -1, dy: 0 }, pull };
    case 'back':
      return { from: { ...right, dx: -1 }, path: `H${x}`, to: left, pull };
    case 'down':
      return { from: { x: x + w / 2, y, dx: 0, dy: 1 }, path: `V${y + h}`, to: { x: x + w / 2, y: y + h, dx: 0, dy: 1 }, pull };
    case 'roofs': {
      // Along the garden wall, up the first house, over the roofs, and down again: where they are in the picture behind it.
      const [X, Y] = [(p: number) => x + w * p, (p: number) => y + h * p];
      return { from: { x: X(0.945), y: Y(0.585), dx: 0, dy: 1 }, path: `H${X(0.9235)}V${Y(0.075)}L${X(0.9265)} ${Y(0.03)}H${X(0.0735)}L${X(0.0765)} ${Y(0.075)}V${Y(0.585)}H${X(0.016)}q-12 0-12 12`, to: { x: X(0.016) - 12, y: Y(0.585) + 12, dx: 0, dy: 1 }, pull };
    }
    case 'mark': {
      // Four pixels, without lifting: each is closed before the line moves to the next. They're the mark's own proportions.
      const u = h / 19;
      const box = (cx: number, cy: number) => `L${x + cx * u} ${y + cy * u}h${5 * u}v${5 * u}h${-5 * u}v${-5 * u}`;
      return { from: { x: x + 12 * u, y, dx: -1, dy: 0 }, path: box(7, 0) + box(0, 0) + box(0, 7) + box(0, 14), to: { x, y: y + 14 * u, dx: 0, dy: 1 }, pull };
    }
    default:
      return { from: { ...left, dx: 1 }, path: `H${x + w}`, to: right, pull };
  }
}

/** Where the line runs through a figure. On a phone there's no room for it to wander, so it keeps to the margin, like a
 *  spine, and each figure has its own piece of it. */
export function Line({ back, pull, className }: { back?: boolean; pull: number; className: string }) {
  return (
    <>
      <div data-pen={back ? 'back' : 'across'} data-pull={pull} className={`absolute h-0 max-lg:hidden ${className}`} />
      <div className={`${styles.own} absolute lg:hidden ${className}`} />
    </>
  );
}

export function Pen({ book }: { book: RefObject<HTMLElement | null> }) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const pane = useRef<SVGRectElement>(null);
  const still = useReduced() || embedded;
  useEffect(() => {
    const [page, sheet, line] = [book.current, svg.current, path.current];
    if (!page || !sheet || !line) return;
    const scroller = scrollParent(page);
    const over = lit.current!;
    let raf = 0;
    let length = 0;
    let drawn = 0;
    let before = '';
    let reach: number[] = [];
    const STEP = 24;
    const ends: { el: HTMLElement; at: number }[] = [];

    const lay = () => {
      const box = page.getBoundingClientRect();
      // A canvas preview scales the page, so positions are put back to the page's own pixels.
      const k = box.width / page.offsetWidth || 1;
      const all = [...page.querySelectorAll<HTMLElement>('[data-pen]')].filter(el => el.offsetWidth || el.offsetHeight);
      // Going back, the right-hand one of two side by side comes first.
      all.forEach((el, i) => {
        const next = all[i + 1];
        if (next && el.dataset.pen === 'back' && next.dataset.pen === 'back' && Math.abs(el.getBoundingClientRect().top - next.getBoundingClientRect().top) < 40 * k) [all[i], all[i + 1]] = [next, el];
      });
      let d = '';
      let last: Stretch | undefined;
      const marks: [HTMLElement, string][] = [];
      for (const el of all) {
        const r = el.getBoundingClientRect();
        const s = stretch(el, (r.left - box.left) / k, (r.top - box.top) / k, r.width / k, r.height / k);
        d += last ? bend(last.to, s.from, last.pull, s.pull, page.offsetWidth) : `M${s.from.x} ${s.from.y}`;
        if (el.dataset.pen === 'roofs')
          for (const [name, v] of Object.entries({ x: (r.left - box.left) / k, y: (r.top - box.top) / k, width: r.width / k, height: r.height / k })) pane.current?.setAttribute(name, String(v));
        marks.push([el, d]);
        d += s.path;
        last = s;
      }
      if (d === before) return;
      before = d;
      const part = length ? drawn / length : 0;
      sheet.setAttribute('height', String(page.offsetHeight));
      ends.length = 0;
      for (const [el, upTo] of marks) {
        line.setAttribute('d', upTo);
        ends.push({ el, at: upTo.includes('C') ? line.getTotalLength() : 0 });
      }
      line.setAttribute('d', d);
      length = line.getTotalLength();
      // How far down the page the line has been by each step of its length.
      reach = [];
      let low = 0;
      for (let at = 0; at <= length; at += STEP) reach.push((low = Math.max(low, line.getPointAtLength(at).y)));
      over.setAttribute('d', d);
      line.style.strokeDasharray = over.style.strokeDasharray = `${length}`;
      drawn = still ? length : part * length;
      show();
      wake();
    };
    const show = () => {
      line.style.strokeDashoffset = over.style.strokeDashoffset = `${Math.max(0, length - drawn)}`;
      for (const e of ends) e.el.toggleAttribute('data-inked', drawn >= e.at - 1);
    };
    const want = () => {
      const top = page.getBoundingClientRect().top;
      const bottom = page.offsetHeight + top <= window.innerHeight + 8;
      if (bottom) return length;
      const y = window.innerHeight * 0.72 - top;
      let i = reach.findIndex(v => v > y);
      if (i < 0) i = reach.length;
      return Math.min(length, i * STEP);
    };
    const frame = () => {
      raf = 0;
      const gap = want() - drawn;
      // It only ever goes forward: what's been drawn stays drawn.
      if (gap <= 1) return;
      drawn += Math.min(gap, Math.max(9, gap * 0.07));
      show();
      wake();
    };
    const wake = () => {
      if (!still) raf ||= requestAnimationFrame(frame);
    };
    lay();
    const size = new ResizeObserver(lay);
    size.observe(page);
    page.querySelectorAll('[data-pen]').forEach(el => size.observe(el));
    scroller.addEventListener('scroll', wake, { passive: true });
    let gone = false;
    void document.fonts.ready.then(() => gone || lay());
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      scroller.removeEventListener('scroll', wake);
    };
  }, [book, still]);
  return (
    <svg ref={svg} aria-hidden="true" width="100%" className={styles.pen}>
      <path ref={path} fill="none" />
      {/* Over the street it turns pale, so it shows against the picture. */}
      <clipPath id="pen-street">
        <rect ref={pane} width="0" height="0" />
      </clipPath>
      <g clipPath="url(#pen-street)">
        <path ref={lit} fill="none" className={styles.lit} />
      </g>
    </svg>
  );
}
