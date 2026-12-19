import { useEffect, useRef } from 'react';
import { scrollParent, useDark, usePhone, useReduced } from '../theme-hooks';
import { useInk } from '../ink';
import { wide as sheetWidth } from '../section';
import { CropMarks } from './crop-marks';

// The subdivision drawing, driven by the reader. It opens as a few large cells; scrolling past divides them, each new cell
// pushing in from an edge, and scrolling back folds them up again. The cells
// make room around the pointer and rise to meet it, and a press divides the one under it. The line, the fills and the ink are the
// Pattern Engine's. Reduced motion and embeds get the finished drawing.

const embedded = document.documentElement.dataset.previewSurface === 'embed';
const FIRST = 16;
const GAP = 7;
const FILLS = ['blank', 'blank', 'up', 'down', 'across', 'upright', 'solid', 'rings'] as const;
export type Fill = (typeof FILLS)[number];
type Rect = { x: number; y: number; w: number; h: number };
type Node = { fill: Fill; pitch: number; kids?: [Node, Node]; wide: boolean; ratio: number; flip: boolean; grown: number; at: number; lean: number; rest: number; rise: number };

export function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const leaf = (rand: () => number): Node => ({ fill: FILLS[Math.floor(rand() * FILLS.length)], pitch: 4 + Math.floor(rand() * 3) * 2.5, wide: false, ratio: 0.5, flip: false, grown: 0, at: 2, lean: 0, rest: rand() * 5, rise: 0 });

/** Divides a cell along its longer side. Its drawing stays with the larger part; the new part gets its own. */
function split(node: Node, r: Rect, rand: () => number, at: number) {
  node.wide = r.w > r.h * (0.8 + rand() * 0.4);
  node.ratio = 0.56 + rand() * 0.16;
  node.flip = rand() > 0.5;
  node.at = at;
  node.kids = [{ ...leaf(rand), fill: node.fill, pitch: node.pitch }, leaf(rand)];
}

/** The two parts of a divided cell. The new one is nothing until the division grows. */
function parts(node: Node, r: Rect): [Rect, Rect] {
  const keep = 1 - (1 - Math.min(0.86, Math.max(0.14, node.ratio + node.lean))) * node.grown;
  if (node.wide) {
    const w = r.w * keep;
    return node.flip ? [{ ...r, x: r.x + r.w - w, w }, { ...r, w: r.w - w }] : [{ ...r, w }, { ...r, x: r.x + w, w: r.w - w }];
  }
  const h = r.h * keep;
  return node.flip ? [{ ...r, y: r.y + r.h - h, h }, { ...r, h: r.h - h }] : [{ ...r, h }, { ...r, y: r.y + h, h: r.h - h }];
}

/** The whole drawing, planned ahead: always the largest cell next, each division given its place along the scroll. */
function plan(aspect: number, count: number, seed: number): Node {
  const rand = random(seed);
  const root = leaf(rand);
  root.fill = 'blank';
  const open: { node: Node; r: Rect }[] = [{ node: root, r: { x: 0, y: 0, w: aspect, h: 1 } }];
  for (let i = 0; i < count; i++) {
    let best = 0;
    let most = 0;
    open.forEach((o, n) => {
      const score = o.r.w * o.r.h * (0.45 + rand());
      if (score > most) [best, most] = [n, score];
    });
    const [{ node, r }] = open.splice(best, 1);
    split(node, r, rand, i < FIRST ? -1 : (i - FIRST) / (count - FIRST));
    node.grown = 1;
    const [a, b] = parts(node, r);
    node.grown = 0;
    open.push({ node: node.kids![0], r: a }, { node: node.kids![1], r: b });
  }
  return root;
}

/** The line patterns a cell can hold, in the current ink, inside its own edge. */
export function drawFill(ctx: CanvasRenderingContext2D, fill: Fill, pitch: number, x: number, y: number, w: number, h: number, stock?: string) {
  if (fill === 'solid' && stock) {
    const ink = ctx.fillStyle;
    ctx.fillStyle = stock;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = ink;
  } else if (fill === 'solid') {
    ctx.globalAlpha = 0.24;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  const p = pitch;
  if (fill === 'across') for (let v = y + p; v < y + h; v += p) ctx.moveTo(x, v), ctx.lineTo(x + w, v);
  if (fill === 'upright') for (let v = x + p; v < x + w; v += p) ctx.moveTo(v, y), ctx.lineTo(v, y + h);
  if (fill === 'up' || fill === 'down') {
    const step = p * 1.5;
    for (let c = step; c < w + h; c += step) {
      // The line x + y = c across the cell, mirrored for the other direction.
      const x1 = Math.max(0, c - h);
      const x2 = Math.min(w, c);
      const m = (v: number) => (fill === 'up' ? x + v : x + w - v);
      ctx.moveTo(m(x1), y + c - x1);
      ctx.lineTo(m(x2), y + c - x2);
    }
  }
  if (fill === 'rings')
    for (let q = Math.min(w, h) / 2 - 5; q > 1; q -= p) {
      ctx.moveTo(x + w / 2 + q, y + h / 2);
      ctx.arc(x + w / 2, y + h / 2, q, 0, Math.PI * 2);
    }
  ctx.stroke();
}

/** One cell, a card `node.rise` pixels off the paper: its shadow stays down while the card moves up toward the light. */
function drawCell(ctx: CanvasRenderingContext2D, node: Node, r: Rect, paper: string, dark: boolean, stock?: string) {
  const z = node.rise;
  const x = r.x + GAP / 2 - z * 0.25;
  const y = r.y + GAP / 2 - z * 0.6;
  const w = r.w - GAP;
  const h = r.h - GAP;
  if (w < 1.5 || h < 1.5) return;
  const ink = ctx.fillStyle;
  ctx.fillStyle = dark ? '#000' : '#3a2413';
  for (let i = 3; i > 0; i--) {
    ctx.globalAlpha = (dark ? 0.16 : 0.055) * Math.min(1, z / 4);
    ctx.fillRect(x + z * 0.35 * i, y + z * 0.75 * i, w, h);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = paper;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = ink;
  if (dark) {
    // On dark paper a shadow hardly shows, so height is also light.
    ctx.globalAlpha = z * 0.007;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
  }
  drawFill(ctx, node.fill, node.pitch, x, y, w, h, stock);
}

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
        node.rise += (want - node.rise) * (first || still ? 1 : 1 - Math.exp(-dt * 8));
        cells.push([node, r]);
      };
      const walk = (node: Node, r: Rect, depth: number) => {
        if (!node.kids) return cell(node, r);
        node.grown += ((node.at <= progress ? 1 : 0) - node.grown) * follow;
        if (node.grown < 0.002) return cell(node, r);
        const [a, b] = parts(node, r);
        // Room goes to whichever part holds the pointer, more at the top of the tree where there's more to give.
        let want = still ? 0 : Math.sin(now / 2600 + depth * 1.7 + node.ratio * 40) * 0.012;
        if (pointer.on && pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h) {
          const inA = pointer.x >= a.x && pointer.x <= a.x + a.w && pointer.y >= a.y && pointer.y <= a.y + a.h;
          want += inA ? 0.07 : -0.11;
        }
        node.lean += (want - node.lean) * (still ? 1 : 1 - Math.exp(-dt * 4));
        walk(node.kids[0], a, depth + 1);
        walk(node.kids[1], b, depth + 1);
      };
      const pad = phone ? 10 : 22;
      walk(tree, { x: pad, y: pad, w: w - pad * 2, h: h - pad * 2 }, 0);
      cells.sort((a, b) => a[0].rise - b[0].rise).forEach(([node, r]) => drawCell(ctx, node, r, bg, dark, brand.stock));
      first = false;
      if (seen && !still) raf = requestAnimationFrame(render);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const point = (e: PointerEvent) => {
      const at = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - at.left) / at.width) * canvas.offsetWidth;
      pointer.y = ((e.clientY - at.top) / at.height) * canvas.offsetHeight;
      pointer.on = e.pointerType === 'mouse';
    };
    const leave = () => void (pointer.on = false);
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
    };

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
      scroller.addEventListener('scroll', read, { passive: true });
      canvas.addEventListener('pointermove', point);
      canvas.addEventListener('pointerleave', leave);
      canvas.addEventListener('click', press);
    }
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      size.disconnect();
      scroller.removeEventListener('scroll', read);
      canvas.removeEventListener('pointermove', point);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('click', press);
    };
  }, [dark, phone, still, wide, seed, brand, at]);

  return (
    <div ref={root} className={wide || fill ? (fill ? 'size-full' : 'bg-background') : sheetWidth}>
      <div className={`relative ${fill ? 'size-full' : wide ? 'h-[clamp(280px,42svh,460px)] border-t border-foreground/25' : 'h-[clamp(300px,46svh,440px)] border border-foreground/20'}`}>
        {!wide && !fill && <CropMarks />}
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
      </div>
    </div>
  );
}
