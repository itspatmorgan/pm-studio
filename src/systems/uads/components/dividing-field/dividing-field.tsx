import { useEffect, useRef } from 'react';
import { scrollParent, useDark, usePhone, useReduced, held } from '../theme-hooks';
import { useInk } from '../ink';
import { wide as sheetWidth } from '../section';
import { parts, plan, random, drawCell, split, type Node, type Rect } from './cells';
import { CropMarks } from './crop-marks';

// The subdivision drawing, driven by the reader. It opens as a few large cells; scrolling past divides them, each new cell
// pushing in from an edge, and scrolling back folds them up again. The cells
// make room around the pointer and rise to meet it, and a press divides the one under it. The line, the fills and the ink are the
// Pattern Engine's. Reduced motion and embeds get the finished drawing.

const embedded = held();
/** `wide` runs it from edge to edge, without its frame. */
export function DividingField({ wide = false, fill = false, seed = 31, at }: { /** Edge to edge of the page. */ wide?: boolean; /** As large as what it's in. */ fill?: boolean; seed?: number; /** Held at a moment from 0 to 1, for a picture of it. */ at?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(root);
  const phone = usePhone();
  const reduced = useReduced();
  const still = reduced || embedded || at !== undefined;
  const brand = useInk(dark);

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!el || !canvas || !ctx) return;
    const { bg: sheet, ink } = brand;
    // Edge to edge it's drawn on the page itself.
    const bg = wide ? getComputedStyle(el).backgroundColor : sheet;
    const tree = plan(phone ? 1 : wide ? 4 : 2.5, phone ? 40 : wide ? 110 : 84, seed);
    const rand = random(7);
    const scroller = scrollParent(el);
    const pointer = { x: 0, y: 0, on: false };
    let progress = still ? (at ?? 0.55) : 0;
    let raf = 0;
    let seen = false;
    let then = 0;
    let first = true;

    const read = () => {
      if (still) return;
      const screen = window.innerHeight;
      progress = Math.max(0, Math.min(1, (screen * 0.75 - el.getBoundingClientRect().top) / (screen * 0.7)));
    };

    const render = (now: number) => {
      raf = 0;
      // How much anything moved this frame: frames run only while something is still settling, and the scroll or the pointer wakes
      // them again.
      let busy = 0;
      const dt = Math.min(50, now - then) / 1000;
      then = now;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;
      ctx.lineWidth = 1;
      const follow = first || still ? 1 : 1 - Math.exp(-dt * 7);
      // Cells near the pointer come up to meet it. They're drawn lowest first, so a raised one covers its neighbours.
      const cells: [Node, Rect][] = [];
      const cell = (node: Node, r: Rect) => {
        const away = pointer.on ? Math.hypot(r.x + r.w / 2 - pointer.x, r.y + r.h / 2 - pointer.y) : Infinity;
        const want = node.rest + 13 * Math.exp(-((away / 150) ** 2));
        const rise = (want - node.rise) * (first || still ? 1 : 1 - Math.exp(-dt * 8));
        node.rise += rise;
        busy = Math.max(busy, Math.abs(rise));
        cells.push([node, r]);
      };
      const walk = (node: Node, r: Rect) => {
        if (!node.kids) return cell(node, r);
        const grow = ((node.at <= progress ? 1 : 0) - node.grown) * follow;
        node.grown += grow;
        busy = Math.max(busy, Math.abs(grow) * 100);
        if (node.grown < 0.002) return cell(node, r);
        const [a, b] = parts(node, r);
        // Room goes to whichever part holds the pointer. Left alone, the drawing holds still: it moves only for the scroll and the
        // pointer.
        let want = 0;
        if (pointer.on && pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h) {
          const inA = pointer.x >= a.x && pointer.x <= a.x + a.w && pointer.y >= a.y && pointer.y <= a.y + a.h;
          want += inA ? 0.07 : -0.11;
        }
        const lean = (want - node.lean) * (still ? 1 : 1 - Math.exp(-dt * 4));
        node.lean += lean;
        busy = Math.max(busy, Math.abs(lean) * 100);
        walk(node.kids[0], a);
        walk(node.kids[1], b);
      };
      const pad = phone ? 10 : 22;
      walk(tree, { x: pad, y: pad, w: w - pad * 2, h: h - pad * 2 });
      cells.sort((a, b) => a[0].rise - b[0].rise).forEach(([node, r]) => drawCell(ctx, node, r, bg, dark, brand.stock));
      first = false;
      if (seen && !still && busy > 0.01) raf = requestAnimationFrame(render);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const point = (e: PointerEvent) => {
      const at = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - at.left) / at.width) * canvas.offsetWidth;
      pointer.y = ((e.clientY - at.top) / at.height) * canvas.offsetHeight;
      pointer.on = e.pointerType === 'mouse';
      wake();
    };
    const leave = () => { pointer.on = false; wake(); };
    const press = (e: PointerEvent | MouseEvent) => {
      if ('pointerType' in e) point(e as PointerEvent);
      const pad = phone ? 10 : 22;
      let node = tree;
      let r: Rect = { x: pad, y: pad, w: canvas.offsetWidth - pad * 2, h: canvas.offsetHeight - pad * 2 };
      while (node.kids && node.grown > 0.5) {
        const [a, b] = parts(node, r);
        const inA = pointer.x >= a.x && pointer.x <= a.x + a.w && pointer.y >= a.y && pointer.y <= a.y + a.h;
        node = node.kids[inA ? 0 : 1];
        r = inA ? a : b;
      }
      if (Math.max(r.w, r.h) < 30) return;
      // A cell the scroll was going to divide later divides now; any other gets a new division.
      if (node.kids) node.at = -1;
      else split(node, r, rand, -1);
      wake();
    };

    const scrolled = () => { read(); wake(); };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) wake();
    });
    const size = new ResizeObserver(() => {
      read();
      wake();
    });
    read();
    watch.observe(canvas);
    size.observe(canvas);
    if (!still) {
      scroller.addEventListener('scroll', scrolled, { passive: true });
      canvas.addEventListener('pointermove', point);
      canvas.addEventListener('pointerleave', leave);
      canvas.addEventListener('click', press);
    }
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      size.disconnect();
      scroller.removeEventListener('scroll', scrolled);
      canvas.removeEventListener('pointermove', point);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('click', press);
    };
  }, [dark, phone, still, wide, seed, brand, at]);

  return (
    <div ref={root} className={wide || fill ? (fill ? 'size-full' : 'bg-background') : sheetWidth}>
      <div className={`relative ${fill ? 'size-full' : wide ? 'h-[clamp(280px,42svh,460px)] border-t border-(--line)' : 'h-[clamp(300px,46svh,440px)] border border-(--line)'}`}>
        {!wide && !fill && <CropMarks />}
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
      </div>
    </div>
  );
}
