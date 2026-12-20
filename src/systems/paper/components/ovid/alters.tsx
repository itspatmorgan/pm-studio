import { useEffect, useRef, type ReactNode } from 'react';
import { drawFill, random, type Fill } from '../dividing-field/cells';
import { square, vane, type Point } from '../first-feather/vane';
import { useInk } from '../ink';
import { scrollParent, useDark, usePhone, useReduced } from '../theme-hooks';

// “And alters nature,” drawn. Home's first feather is a plan whose cells leave and become barbs; this is the same change the other
// way, held for as long as it takes to read the line. A feather as it grows, its barbs soft and leaning toward the tip, is taken apart
// as the page goes by: each barb straightens into a cell of a ruled sheet, the shaft into the rule they're measured along, and the
// sheet's corners are marked. The pointer lifts the cells near it off the paper, as it does on Home, and ruffles the barbs before that.

const embedded = typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const FILLS: Fill[] = ['blank', 'up', 'across', 'blank', 'down', 'upright', 'blank', 'up'];

/** How far it is taken apart, from 0 to 1, as its section passes. The words are told the same, to set themselves by. */
export function Alters({ children, at, words }: { /** The line, set over the drawing. */ children?: ReactNode; /** Held at a moment, for a picture of it. */ at?: number; /** Told how far along it is. */ words?: (k: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(root);
  const phone = usePhone();
  const still = useReduced() || embedded || at !== undefined;
  const ink = useInk(dark);
  const tell = useRef(words);
  tell.current = words;

  useEffect(() => {
    const [el, stage, canvas] = [root.current, stageRef.current, canvasRef.current];
    const ctx = canvas?.getContext('2d');
    if (!el || !stage || !canvas || !ctx) return;
    const rand = random(19);
    const each = phone ? 14 : 22;
    const [cols, rows] = phone ? [7, 4] : [11, 4];
    const look = Array.from({ length: each * 2 }, () => ({ fill: FILLS[Math.floor(rand() * FILLS.length)], pitch: 4 + Math.floor(rand() * 3) * 2, wait: rand(), rise: 0, ruffle: 0, quick: 0 }));
    // One cell picked out in sand, as the sheet's one thing that matters.
    look[Math.floor(each * 1.3)].fill = 'solid' as Fill;
    const scroller = scrollParent(el);
    const pointer = { x: 0, y: 0, on: false };
    let want = still ? (at ?? 0.92) : 0;
    let k = want;
    let [raf, then, seen] = [0, 0, false];

    const read = () => {
      if (still) return;
      const box = el.getBoundingClientRect();
      const run = box.height - window.innerHeight;
      want = clamp((-box.top / Math.max(1, run)) * 1.25 - 0.12);
    };

    const render = (now: number) => {
      raf = 0;
      const dt = then ? Math.min(40, now - then) / 1000 : 0;
      then = now;
      const t = still ? 0 : now / 1000;
      if (!still) k += (want - k) * (1 - Math.exp(-dt * 6));
      tell.current?.(k);
      const [w, h] = [canvas.offsetWidth, canvas.offsetHeight];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.lineWidth = 1;
      ctx.strokeStyle = ctx.fillStyle = ink.ink;

      // The feather lies across the lower part of the stage, its quill at the left; the sheet takes the same room.
      const span = Math.min(w - (phone ? 36 : 120), 1040);
      const [x0, cy] = [(w - span) / 2, h * (phone ? 0.64 : 0.66)];
      const wide = Math.min(span * 0.11, h * 0.16);
      const { shaft, barbs } = vane([x0, cy + wide * 0.5], [x0 + span * 0.55, cy + wide * 0.35], [x0 + span, cy - wide * 0.9], wide, each);
      const cw = span / cols;
      const ch = Math.min(cw * 0.66, (h * 0.42) / rows);
      const top = cy - (ch * rows) / 2 - ch * 0.2;
      const rule = top + ch * rows + (phone ? 18 : 26);

      // The sheet's marks come once it's mostly taken apart.
      const ruled = smooth(clamp((k - 0.62) / 0.3));
      if (ruled > 0) {
        ctx.globalAlpha = ruled;
        // The rule they're measured along, with a tick for each column and a number every other.
        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const x = x0 + c * cw;
          ctx.moveTo(x, rule - (c % 2 ? 4 : 8));
          ctx.lineTo(x, rule + 4);
        }
        ctx.stroke();
        ctx.font = `11px ${getComputedStyle(el).getPropertyValue('--font-sans') || 'sans-serif'}`;
        ctx.textAlign = 'center';
        for (let c = 0; c < cols; c += 2) ctx.fillText(String(c + 1), x0 + (c + 0.5) * cw, rule + 18);
        // Corners, as a sheet is marked to be cut.
        const m = 10;
        const [l, r, tp, b] = [x0 - m, x0 + span + m, top - m, top + ch * rows + m];
        ctx.beginPath();
        for (const [x, y, dx, dy] of [[l, tp, 1, 1], [r, tp, -1, 1], [l, b, 1, -1], [r, b, -1, -1]] as const) {
          ctx.moveTo(x - dx * 14, y);
          ctx.lineTo(x + dx * 6, y);
          ctx.moveTo(x, y - dy * 14);
          ctx.lineTo(x, y + dy * 6);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Each barb, from where it grew to its cell. Those near the quill go first.
      barbs.forEach((barb, i) => {
        const me = look[i];
        const along = i % each;
        const g = smooth(clamp((k - 0.08 - (along / each) * 0.38 - me.wait * 0.1) / 0.32));
        // Two to a column on each side, so every barb has a cell of its own: one side fills the top rows and the other the bottom.
        const col = Math.floor(along / 2);
        const row = (barb.side < 0 ? 0 : 2) + (along % 2);
        const [cx, cy2] = [x0 + (col + 0.5) * cw, top + (row + 0.5) * ch];
        // Near the pointer, a cell lifts off the paper, and a barb is ruffled.
        if (dt) {
          const near = pointer.on ? Math.exp(-((cx - pointer.x) ** 2 + (cy2 - pointer.y) ** 2) / 5000) : 0;
          me.rise += (near * 12 * g - me.rise) * (1 - Math.exp(-dt * 8));
          const nb = pointer.on ? Math.exp(-((barb.at[0] - pointer.x) ** 2 + (barb.at[1] - pointer.y) ** 2) / 2500) : 0;
          me.quick += ((nb * 0.5 * -barb.side - me.ruffle) * 80 - me.quick * 9) * dt;
          me.ruffle += me.quick * dt;
        }
        const sway = t ? Math.sin(t * 1.1 - barb.u * 2.2) * 3 * barb.u * (1 - g) : 0;
        const flat = square(cw - 7, ch - 7);
        const points = barb.points.map((p, j): Point => [mix(p[0], flat[j][0], g), mix(p[1], flat[j][1], g)]);
        const air = Math.sin(g * Math.PI);
        ctx.save();
        ctx.translate(mix(barb.at[0], cx, g) - me.rise * 0.25 + air * (me.wait - 0.5) * 50, mix(barb.at[1], cy2, g) + sway - me.rise * 0.6 - air * 30);
        ctx.rotate(barb.angle * (1 - g) + air * (me.wait - 0.5) * 1.2);
        ctx.translate(...barb.root);
        ctx.rotate(me.ruffle * (1 - g));
        ctx.translate(-barb.root[0], -barb.root[1]);
        const edge = new Path2D();
        edge.moveTo(...points[0]);
        const by = (a: Point, m: Point, b: Point) => edge.quadraticCurveTo(2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, ...b);
        by(points[0], points[1], points[2]);
        edge.lineTo(...points[4]);
        by(points[4], points[5], points[6]);
        edge.closePath();
        if (me.rise > 0.5) {
          // Its shadow stays on the paper.
          ctx.save();
          ctx.translate(me.rise * 0.35, me.rise * 0.75);
          ctx.globalAlpha = dark ? 0.3 : 0.08;
          ctx.fillStyle = dark ? '#000' : '#3a2413';
          ctx.fill(edge);
          ctx.restore();
        }
        ctx.fillStyle = ink.bg;
        ctx.fill(edge);
        ctx.fillStyle = ink.ink;
        ctx.save();
        ctx.clip(edge);
        const xs = points.map(p => p[0]);
        const ys = points.map(p => p[1]);
        const [bx, by0] = [Math.min(...xs) - 2, Math.min(...ys) - 2];
        // As it grew, its hatch runs the way its barbs do; in the sheet, each cell has its own.
        const fill = g < 0.5 ? (barb.side < 0 ? 'down' : 'up') : me.fill;
        ctx.globalAlpha = g < 0.5 ? 0.7 : 1;
        drawFill(ctx, fill, g < 0.5 ? 2.6 : mix(2.6, me.pitch, g), bx, by0, Math.max(...xs) - bx + 2, Math.max(...ys) - by0 + 2, ink.stock);
        ctx.globalAlpha = 1;
        ctx.restore();
        ctx.globalAlpha = g < 0.2 ? 0.55 + g * 2 : 1;
        ctx.stroke(edge);
        ctx.globalAlpha = 1;
        ctx.restore();
      });

      // The shaft, which straightens into the rule.
      const straight = smooth(clamp((k - 0.4) / 0.4));
      const along = (u: number): Point => {
        const [x, y] = shaft(u);
        const sway = t ? Math.sin(t * 1.1 - u * 2.2) * 3 * u * (1 - straight) : 0;
        return [mix(x, x0 + u * span, straight), mix(y + sway, rule, straight)];
      };
      const thick = (phone ? 1.6 : 3) * (1 - straight * 0.7);
      const [left, right]: Point[][] = [[], []];
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const [a, b] = [along(Math.max(0, u - 0.01)), along(Math.min(1, u + 0.01))];
        const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const half = thick * (1 - u * 0.85) * clamp(0.25 + u * 12) + 0.5;
        const [nx, ny] = [(-(b[1] - a[1]) / far) * half, ((b[0] - a[0]) / far) * half];
        const [x, y] = along(u);
        left.push([x + nx, y + ny]);
        right.unshift([x - nx, y - ny]);
      }
      ctx.beginPath();
      [...left, ...right].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
      ctx.closePath();
      ctx.fillStyle = straight > 0.9 ? ink.ink : ink.stock;
      ctx.fill();
      ctx.stroke();
      if (seen && !still) raf = requestAnimationFrame(render);
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      pointer.on = e.pointerType === 'mouse';
    };
    const leave = () => void (pointer.on = false);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
      else then = 0;
    });
    const size = new ResizeObserver(wake);
    read();
    watch.observe(stage);
    size.observe(canvas);
    if (!still) {
      scroller.addEventListener('scroll', read, { passive: true });
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerleave', leave);
    }
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      size.disconnect();
      scroller.removeEventListener('scroll', read);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
    };
  }, [dark, phone, still, ink, at]);

  // Tall, so the stage holds still on screen while the change plays out over a long scroll. Held still, it's one screen.
  return (
    <div ref={root} className={`relative ${still ? '' : 'h-[230svh] md:h-[260svh]'}`}>
      <div ref={stageRef} className={`${still ? 'relative h-[640px]' : 'sticky top-0 h-svh'} overflow-hidden`}>
        <canvas ref={canvasRef} role="img" aria-label="A feather taken apart, its barbs set out as the cells of a ruled sheet" className="absolute inset-0 size-full" />
        <div className="pointer-events-none relative">{children}</div>
      </div>
    </div>
  );
}
