import { useEffect, useRef, type ReactNode } from 'react';
import { CropMarks } from '../dividing-field/crop-marks';
import { drawCell, drawFill, GAP, parts, plan, random, split, type Node, type Rect } from '../dividing-field/cells';
import { useInk } from '../ink';
import { wide as sheetWidth } from '../section';
import { scrollParent, useDark, usePhone, useReduced, held } from '../theme-hooks';
import { square, vane, type Point, type Vane } from './vane';

// The line from Ovid, drawn. It moves only for the reader (the scroll, the pointer, a press) and holds still when left alone. Above it is a plan, divided into cells as the page goes by: the unknown arts. Then nearly half of its cells
// leave, keeping their hatching, and become the barbs of one feather beside the line: nature, altered. Where each was stays marked on
// the plan. It's the first of the feathers he lays in order at the end of the page. The barbs part around the pointer and close again,
// and a press ruffles them.

const embedded = held();
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** A cell that leaves, and the barb it turns into. `open` is how far that barb is turned from its place. */
type Goer = { node: Node; barb: number; wait: number; spin: number; drift: number; open: number; quick: number; from?: Rect; k: number };

export function FirstFeather({ children, at }: { /** What it's drawn beside, at the top left. */ children?: ReactNode; /** Held at a moment from 0 to 1, for a picture of it. */ at?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(root);
  const phone = usePhone();
  const still = useReduced() || embedded || at !== undefined;
  const brand = useInk(dark);

  useEffect(() => {
    const [el, frame, area, canvas] = [root.current, frameRef.current, areaRef.current, canvasRef.current];
    const ctx = canvas?.getContext('2d');
    if (!el || !frame || !area || !canvas || !ctx) return;
    const rand = random(11);
    const each = phone ? 12 : 20;
    const tree = plan(phone ? 1 : 2.5, phone ? 44 : 92, 31);

    // Which cells go: not the smallest, and none with rings, which wouldn't survive being a barb.
    const leaves: { node: Node; r: Rect }[] = [];
    const gather = (node: Node, r: Rect) => {
      if (!node.kids) return void leaves.push({ node, r });
      node.grown = 1;
      const [a, b] = parts(node, r);
      node.grown = 0;
      gather(node.kids[0], a);
      gather(node.kids[1], b);
    };
    gather(tree, { x: 0, y: 0, w: phone ? 1 : 2.5, h: 1 });
    const chosen = leaves
      .filter(l => l.node.fill !== 'rings')
      .map(l => ({ ...l, rank: Math.sqrt(l.r.w * l.r.h) * (0.6 + rand()) }))
      .sort((a, b) => b.rank - a.rank)
      .slice(0, each * 2)
      // From left to right, as the barbs go from the quill to the tip, so they don't all cross on the way.
      .sort((a, b) => a.r.x + a.r.w / 2 - b.r.x - b.r.w / 2);
    const goers: Goer[] = chosen.map(({ node, r }, i) => ({
      node,
      barb: (i % 2) * each + Math.floor(i / 2),
      // The lowest go first.
      wait: clamp((1 - r.y - r.h / 2) * 0.65 + rand() * 0.35),
      spin: (rand() - 0.5) * 1.5,
      drift: (rand() - 0.5) * 120,
      open: 0,
      quick: 0,
      k: 0,
    }));
    const going = new Map(goers.map(g => [g.node, g]));

    const scroller = scrollParent(el);
    const pointer = { x: 0, y: 0, on: false };
    let [divided, want] = still ? [1, at ?? 1] : [0, 0];
    let made = want;
    let shape: Vane | undefined;
    let shaped = '';
    let [raf, then, seen, first] = [0, 0, false, true];

    const read = () => {
      if (still) return;
      const top = frame.getBoundingClientRect().top / window.innerHeight;
      divided = clamp((0.78 - top) / 0.44);
      want = clamp((0.2 - top) / 0.34);
    };

    const render = (now: number) => {
      raf = 0;
      // How much anything moved this frame. Left alone, the drawing holds still: frames run only while something is settling, and
      // the scroll or the pointer wakes them again.
      let busy = 0;
      const dt = Math.min(40, now - then) / 1000;
      then = now;
      const [w, h] = [canvas.offsetWidth, canvas.offsetHeight];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const base = el.getBoundingClientRect();
      const [box, room] = [frame.getBoundingClientRect(), area.getBoundingClientRect()];
      const sheet = { x: box.left - base.left, y: box.top - base.top, w: box.width, h: box.height };
      const key = [sheet.x, sheet.w, room.top - base.top, room.height].map(Math.round).join();
      if (key !== shaped) {
        shaped = key;
        const put = (x: number, y: number): Point => [sheet.x + sheet.w * x, room.top - base.top + room.height * y];
        shape = phone ? vane(put(0.02, 0.97), put(0.62, 0.86), put(0.93, 0.4), sheet.w * 0.14, each) : vane(put(0.06, 0.95), put(0.64, 0.84), put(0.965, 0.14), Math.min(sheet.w * 0.1, room.height * 0.19), each);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = ctx.fillStyle = brand.ink;
      ctx.lineWidth = 1;
      ctx.lineJoin = 'round';
      // However fast the page is thrown, they take their time.
      if (!still) {
        const step = Math.max(-dt * 0.8, Math.min(dt * 0.5, want - made));
        made += step;
        busy = Math.max(busy, Math.abs(step) * 100);
      }

      const follow = first || still ? 1 : 1 - Math.exp(-dt * 7);
      const cells: [Node, Rect][] = [];
      goers.forEach(g => (g.from = undefined));
      const cell = (node: Node, r: Rect) => {
        const away = pointer.on ? Math.hypot(r.x + r.w / 2 - pointer.x, r.y + r.h / 2 - pointer.y) : Infinity;
        const rise = (node.rest + 13 * Math.exp(-((away / 150) ** 2)) - node.rise) * (first || still ? 1 : 1 - Math.exp(-dt * 8));
        node.rise += rise;
        busy = Math.max(busy, Math.abs(rise));
        const g = going.get(node);
        if (!g) return void cells.push([node, r]);
        g.k = smooth(clamp(made * 2.1 - g.wait * 1.1));
        g.from = r;
        if (!g.k) cells.push([node, r]);
        else if (r.w > GAP + 2 && r.h > GAP + 2) {
          ctx.globalAlpha = 0.3 * Math.min(1, g.k * 5);
          ctx.strokeRect(r.x + GAP / 2, r.y + GAP / 2, r.w - GAP, r.h - GAP);
          ctx.globalAlpha = 1;
        }
      };
      const walk = (node: Node, r: Rect) => {
        if (!node.kids) return cell(node, r);
        const grow = ((node.at <= divided ? 1 : 0) - node.grown) * follow;
        node.grown += grow;
        busy = Math.max(busy, Math.abs(grow) * 100);
        if (node.grown < 0.002) return cell(node, r);
        const [a, b] = parts(node, r);
        let lean = 0;
        const inside = (q: Rect) => pointer.on && pointer.x >= q.x && pointer.x <= q.x + q.w && pointer.y >= q.y && pointer.y <= q.y + q.h;
        if (inside(r)) lean += inside(a) ? 0.07 : -0.11;
        const toward = (lean - node.lean) * (still ? 1 : 1 - Math.exp(-dt * 4));
        node.lean += toward;
        busy = Math.max(busy, Math.abs(toward) * 100);
        walk(node.kids[0], a);
        walk(node.kids[1], b);
      };
      const pad = phone ? 10 : 22;
      walk(tree, { x: sheet.x + pad, y: sheet.y + pad, w: sheet.w - pad * 2, h: sheet.h - pad * 2 });
      cells.sort((a, b) => a[0].rise - b[0].rise).forEach(([node, r]) => drawCell(ctx, node, r, brand.bg, dark, brand.stock));
      first = false;
      if (shape) busy = Math.max(busy, feather(shape, dt));
      if (seen && !still && busy > 0.01) raf = requestAnimationFrame(render);
    };

    /** Draws the feather, and says how much its barbs are still moving. */
    const feather = ({ shaft, barbs }: Vane, dt: number) => {
      let moving = 0;
      // The one shaft the rest of them find their places along. It's drawn from the quill up.
      const grown = smooth(clamp((made - 0.12) / 0.6));
      for (const g of goers) {
        if (!g.k || !g.from) continue;
        const { barb, k, node, from } = { ...g, barb: barbs[g.barb], from: g.from };
        if (dt && !still) {
          const [dx, dy] = [barb.at[0] - pointer.x, barb.at[1] - pointer.y];
          const near = pointer.on && k > 0.95 ? Math.exp(-(dx * dx + dy * dy) / (phone ? 1600 : 3600)) : 0;
          // Those before the pointer turn back toward the quill and those past it on toward the tip.
          const past = Math.sign((barb.at[0] - pointer.x) * Math.cos(0.5) - (barb.at[1] - pointer.y) * Math.sin(0.5)) || 1;
          const turn = -barb.side * past * near * 0.42;
          g.quick += ((turn - g.open) * 90 - g.quick * 9) * dt;
          g.open += g.quick * dt;
          moving = Math.max(moving, Math.abs(g.quick), Math.abs(turn - g.open) * 100);
        }
        const z = node.rise * (1 - k);
        const [cx, cy] = [from.x + from.w / 2 - z * 0.25, from.y + from.h / 2 - z * 0.6];
        const air = Math.sin(k * Math.PI);
        const flat = square(Math.max(2, from.w - GAP), Math.max(2, from.h - GAP));
        const points = flat.map((p, i): Point => [mix(p[0], barb.points[i][0], k), mix(p[1], barb.points[i][1], k)]);
        ctx.save();
        ctx.translate(mix(cx, barb.at[0], k) + air * g.drift, mix(cy, barb.at[1], k));
        ctx.rotate(barb.angle * k + air * g.spin);
        ctx.translate(...barb.root);
        ctx.rotate(g.open);
        ctx.translate(-barb.root[0], -barb.root[1]);
        const edge = new Path2D();
        edge.moveTo(...points[0]);
        // Through the middle of each long side, so it's straight for a cell and bent for a barb.
        const by = (a: Point, m: Point, b: Point) => edge.quadraticCurveTo(2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, ...b);
        by(points[0], points[1], points[2]);
        edge.lineTo(...points[4]);
        by(points[4], points[5], points[6]);
        edge.closePath();
        ctx.fillStyle = brand.bg;
        ctx.fill(edge);
        ctx.fillStyle = brand.ink;
        ctx.save();
        ctx.clip(edge);
        const [xs, ys] = [points.map(p => p[0]), points.map(p => p[1])];
        const [x0, y0] = [Math.min(...xs) - 2, Math.min(...ys) - 2];
        drawFill(ctx, node.fill, mix(node.pitch, Math.min(node.pitch, 5.5), k), x0, y0, Math.max(...xs) - x0 + 2, Math.max(...ys) - y0 + 2, brand.stock);
        ctx.restore();
        ctx.stroke(edge);
        ctx.restore();
      }
      if (grown > 0) {
        const thick = phone ? 1.6 : 3.2;
        const [left, right]: Point[][] = [[], []];
        for (let i = 0; i <= 40; i++) {
          const u = (i / 40) * grown;
          const [a, b] = [shaft(Math.max(0, u - 0.01)), shaft(Math.min(1, u + 0.01))];
          const far = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const half = thick * (1 - u * 0.85) * clamp(0.25 + u * 12);
          const [nx, ny] = [(-(b[1] - a[1]) / far) * half, ((b[0] - a[0]) / far) * half];
          const [x, y] = shaft(u);
          left.push([x + nx, y + ny]);
          right.unshift([x - nx, y - ny]);
        }
        ctx.beginPath();
        [...left, ...right].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
        ctx.closePath();
        ctx.fillStyle = brand.stock;
        ctx.fill();
        ctx.strokeStyle = dark ? brand.bg : brand.ink;
        ctx.stroke();
      }
      return moving;
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    const scrolled = () => { read(); wake(); };
    const point = (e: PointerEvent | MouseEvent) => {
      const box = el.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const move = (e: PointerEvent) => {
      point(e);
      pointer.on = e.pointerType === 'mouse';
      wake();
    };
    const leave = () => { pointer.on = false; wake(); };
    const press = (e: MouseEvent) => {
      point(e);
      wake();
      const [box, base] = [frame.getBoundingClientRect(), el.getBoundingClientRect()];
      if (e.clientY > box.bottom) {
        // Blown about, hardest where it was pressed.
        for (const g of goers) {
          const barb = shape?.barbs[g.barb];
          if (!barb || g.k < 0.95) continue;
          g.quick += (rand() - 0.35) * 16 * Math.exp(-Math.hypot(barb.at[0] - pointer.x, barb.at[1] - pointer.y) / 190) * -barb.side;
        }
        return;
      }
      const pad = phone ? 10 : 22;
      let node = tree;
      let r: Rect = { x: box.left - base.left + pad, y: box.top - base.top + pad, w: box.width - pad * 2, h: box.height - pad * 2 };
      if (pointer.x < r.x || pointer.x > r.x + r.w || pointer.y < r.y) return;
      while (node.kids && node.grown > 0.5) {
        const [a, b] = parts(node, r);
        const inA = pointer.x >= a.x && pointer.x <= a.x + a.w && pointer.y >= a.y && pointer.y <= a.y + a.h;
        [node, r] = inA ? [node.kids[0], a] : [node.kids[1], b];
      }
      // The ones that leave are spoken for.
      if (Math.max(r.w, r.h) < 30 || going.has(node)) return;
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
      scroller.addEventListener('scroll', scrolled, { passive: true });
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      el.addEventListener('click', press);
    }
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      size.disconnect();
      scroller.removeEventListener('scroll', scrolled);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('click', press);
    };
  }, [dark, phone, still, brand, at]);

  return (
    <div ref={root} className="relative">
      <div className={sheetWidth}>
        <div ref={frameRef} className="relative h-[clamp(300px,46svh,440px)] border border-(--line)"><CropMarks /></div>
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      <div ref={areaRef} className="relative mt-(--section) h-[430px] md:h-[clamp(440px,62svh,600px)]">{children}</div>
    </div>
  );
}
