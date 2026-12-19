import { useEffect, useRef } from 'react';
import { random } from '../dividing-field';
import { useInk } from '../ink';
import { scrollParent, useDark, usePhone, useReduced } from '../theme-hooks';

// What Daedalus does in the line after the one the page opens with: he lays feathers in order, the smallest first, and makes wings.
// They start as that row, along a ruled line. Coming to them lifts them off it, smallest first, each to its place on one wing or the
// other, and then the wings beat. They bank toward the pointer, and a press scatters them. Each feather is drawn once and only moved.

const embedded = document.documentElement.dataset.previewSurface === 'embed';
/** Paper over and under the drawing, for feathers that fly off it. */
const ROOM = 96;
const TAU = Math.PI * 2;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

type Kind = 'blank' | 'barbs' | 'half' | 'stock';
/** `u` is its place along the wing, from the shoulder to the hand. Lengths are in wing lengths. */
type Feather = { side: 1 | -1; u: number; off: number; length: number; width: number; kind: Kind; turn: number; row: number; nth: number; line: Path2D; barbs: Path2D; dx: number; dy: number; da: number; vx: number; vy: number; va: number };

/** Along the wing's bones, from the shoulder by the elbow and the wrist to the hand. */
const JOINTS = [[0.05, 0], [0.25, -0.13], [0.5, -0.2], [0.68, -0.13]] as const;
function bone(u: number): [number, number] {
  const t = clamp(u) * 3;
  const i = Math.min(2, Math.floor(t));
  const f = t - i;
  const p = (n: number) => JOINTS[Math.max(0, Math.min(3, n))];
  const at = (c: 0 | 1) => {
    const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]];
    return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f);
  };
  return [at(0), at(1)];
}
/** Which way a feather points there: down at the shoulder, and fanned out to nearly level at the hand. */
const fan = (u: number) => mix(1.72, 0.06, u ** 1.5);

/** How wide the vane is along the shaft: bare at the quill, then full, then round at the tip. */
const vane = (t: number) => (t < 0.08 ? 0 : clamp((t - 0.08) / 0.3) ** 0.6 * Math.sqrt(Math.max(0, 1 - clamp((t - 0.7) / 0.3) ** 2.4)));

function drawn(f: Feather, size: number) {
  const len = f.length * size;
  const wide = f.width * size;
  const [lead, trail] = [-0.36 * wide, 0.64 * wide];
  const edge = (t: number, side: number): [number, number] => [t * len, vane(t) * side];
  f.line = new Path2D();
  f.line.moveTo(0.08 * len, 0);
  for (let i = 0; i <= 26; i++) f.line.lineTo(...edge(0.08 + (0.92 * i) / 26, lead));
  for (let i = 26; i >= 0; i--) f.line.lineTo(...edge(0.08 + (0.92 * i) / 26, trail));
  f.line.closePath();
  f.barbs = new Path2D();
  f.barbs.moveTo(0, 0);
  f.barbs.lineTo(len * 0.985, 0);
  if (f.kind === 'blank' || f.kind === 'stock') return;
  const gap = Math.max(3.2, Math.min(5, len / 34));
  for (let x = 0.1 * len; x < len * 0.94; x += gap) {
    for (const side of f.kind === 'half' ? [trail] : [lead, trail]) {
      // Barbs lean toward the tip, so each ends on the edge a little further along than it starts.
      const t = Math.min(0.995, x / len + Math.abs(side) / len * 0.75);
      f.barbs.moveTo(x, 0);
      f.barbs.lineTo(...edge(t, side));
    }
  }
}

function make(phone: boolean): Feather[] {
  const rand = random(12);
  const feathers: Feather[] = [];
  // From the back of the wing to the front: the long feathers of the hand, those of the arm, then three rows of coverts over both.
  const rows: { n: number; from: number; to: number; length: (u: number) => number; width: number; off: number; kinds: Kind[] }[] = [
    { n: phone ? 8 : 10, from: 0.7, to: 1, length: u => mix(0.46, 0.56, Math.sin(((u - 0.7) / 0.3) * Math.PI * 0.75)), width: 0.07, off: 0, kinds: ['barbs', 'barbs', 'half', 'blank'] },
    { n: phone ? 9 : 14, from: 0.02, to: 0.68, length: u => mix(0.3, 0.44, u / 0.68), width: 0.075, off: 0, kinds: ['barbs', 'half', 'stock', 'barbs', 'blank', 'barbs', 'half'] },
    { n: phone ? 11 : 17, from: 0.01, to: 1, length: u => mix(0.2, 0.25, Math.sin(u * Math.PI)), width: 0.062, off: 0, kinds: ['blank', 'half', 'barbs', 'blank', 'stock', 'half'] },
    { n: phone ? 12 : 18, from: 0.02, to: 0.98, length: () => 0.135, width: 0.05, off: -0.008, kinds: ['stock', 'blank', 'half', 'blank', 'blank'] },
    { n: phone ? 12 : 18, from: 0.03, to: 0.95, length: () => 0.078, width: 0.042, off: -0.016, kinds: ['blank', 'blank', 'stock', 'blank'] },
  ];
  for (const side of [1, -1] as const)
    rows.forEach((row, r) => {
      for (let i = 0; i < row.n; i++) {
        const u = mix(row.from, row.to, i / (row.n - 1));
        // Dealt out in turn, and from another place in each row, so no kind gathers in one spot.
        const kind = row.kinds[(i + r * 2 + (side < 0 ? 1 : 0)) % row.kinds.length];
        feathers.push({ side, u, off: row.off, length: row.length(u) * mix(0.97, 1.03, rand()), width: row.width, kind, turn: (rand() - 0.5) * 0.05, row: r, nth: 0, line: new Path2D(), barbs: new Path2D(), dx: 0, dy: 0, da: 0, vx: 0, vy: 0, va: 0 });
      }
    });
  [...feathers].sort((a, b) => a.length - b.length).forEach((f, i) => (f.nth = i / (feathers.length - 1)));
  return feathers.sort((a, b) => a.row - b.row);
}

export function Wings({ at }: { /** Held at a moment from 0 to 1, for a picture of it. */ at?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(root);
  const phone = usePhone();
  const still = useReduced() || embedded || at !== undefined;
  const brand = useInk(dark);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const feathers = make(phone);
    const rand = random(5);
    const scroller = scrollParent(canvas);
    const pointer = { x: 0, y: 0, on: false };
    let [bank, lift] = [0, 0];
    let want = still ? (at ?? 1) : 0;
    let made = want;
    let size = 0;
    let raf = 0;
    let seen = false;
    let then = 0;

    const read = () => {
      if (still) return;
      const box = canvas.getBoundingClientRect();
      // The whole row shows before the first one lifts, and the wings are made by the time all of it has come in.
      const tall = box.height - ROOM * 2;
      want = clamp((window.innerHeight - box.top - ROOM - tall * 0.86) / (tall * 0.16));
    };

    const render = (now: number) => {
      raf = 0;
      const dt = Math.min(40, now - then) / 1000;
      then = now;
      const [w, full] = [canvas.offsetWidth, canvas.offsetHeight];
      const h = full - ROOM * 2;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(full * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(full * dpr);
      }
      const span = Math.min(w / 2 / 1.27, h * 0.92);
      if (span !== size) {
        size = span;
        feathers.forEach(f => drawn(f, size));
      }
      if (!still) {
        // It takes a moment however fast the page is thrown.
        const most = dt * 0.55;
        made += Math.max(-most * 1.6, Math.min(most, want - made));
        const ease = 1 - Math.exp(-dt * 3.5);
        bank += ((pointer.on ? (pointer.x / w - 0.5) * 0.3 : 0) - bank) * ease;
        lift += ((pointer.on ? ((pointer.y - ROOM) / h - 0.5) * 0.5 : 0) - lift) * ease;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, full);
      ctx.strokeStyle = brand.ink;
      ctx.lineJoin = 'round';

      // The line they're laid along.
      const ground = ROOM + h * 0.8;
      const reach = Math.min(w - (phone ? 48 : 80), 1096);
      const left = (w - reach) / 2;
      const flat = 1 - clamp(made * 1.6);
      if (flat > 0) {
        ctx.globalAlpha = 0.5 * flat;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left, ground);
        ctx.lineTo(left + reach, ground);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      const cx = w / 2;
      const cy = ROOM + h * 0.56;
      const t = still ? 0 : now / 1000;
      const aloft = smooth(clamp((made - 0.6) / 0.4));
      const beat = (u: number) => (still ? -0.1 : (-0.08 + 0.17 * Math.sin(t * 1.5 - u * 1.1)) * aloft) + lift * aloft;
      const bob = still ? 0 : Math.sin(t * 1.5 - 0.6) * size * 0.022 * aloft;

      for (const f of feathers) {
        const k = smooth(clamp(made * 1.75 - f.nth * 0.75));
        // On the wing, which bends as it beats: the hand follows the shoulder, and the tips follow the hand.
        const swing = beat(f.u) * (0.35 + 0.75 * f.u);
        const [bx, by] = bone(f.u);
        const [c, s] = [Math.cos(swing), Math.sin(swing)];
        const x = bx * size;
        const y = (by + f.off) * size;
        let a = fan(f.u) + f.turn + beat(f.u + 0.5) * (0.35 + 0.8 * f.u);
        let wx = x * c - y * s;
        const wy = x * s + y * c + bob;
        if (f.side < 0) {
          wx = -wx;
          a = Math.PI - a;
        }
        const [bc, bs] = [Math.cos(bank * aloft), Math.sin(bank * aloft)];
        const px = cx + wx * bc - wy * bs;
        const py = cy + wx * bs + wy * bc;
        a += bank * aloft;
        // In the row, standing on the line by length.
        const rx = left + f.nth * reach;
        let up = -Math.PI / 2;
        if (a - up > Math.PI) up += TAU;
        const arc = Math.sin(k * Math.PI) * size * 0.16;
        if (f.dx || f.dy || f.da) {
          const pull = Math.exp(-dt * 1.5);
          f.vx = (f.vx - f.dx * 5 * dt) * pull;
          f.vy = (f.vy - f.dy * 5 * dt) * pull;
          f.va = (f.va - f.da * 5 * dt) * pull;
          f.dx += f.vx * dt;
          f.dy += f.vy * dt;
          f.da += f.va * dt;
          if (Math.abs(f.dx) + Math.abs(f.dy) < 0.2 && Math.abs(f.vx) + Math.abs(f.vy) < 2) f.dx = f.dy = f.da = f.vx = f.vy = f.va = 0;
        }
        const slim = mix(0.32, 1, k);
        const turn = mix(up, a, k) + f.da;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(mix(rx, px, k) + f.dx, mix(ground, py, k) - arc + f.dy);
        ctx.rotate(turn);
        // The broad side of the vane is always the trailing one.
        ctx.scale(1, slim * f.side);
        ctx.fillStyle = f.kind === 'stock' ? brand.stock : brand.bg;
        ctx.fill(f.line);
        ctx.lineWidth = 0.6;
        ctx.globalAlpha = f.kind === 'stock' && dark ? 1 : 0.75;
        // At night sand is the light and the line around it is the dark.
        if (f.kind === 'stock' && dark) ctx.strokeStyle = brand.bg;
        ctx.stroke(f.barbs);
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1;
        ctx.stroke(f.line);
        ctx.strokeStyle = brand.ink;
      }
      if (seen && !still) raf = requestAnimationFrame(render);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const point = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - box.left) / box.width) * canvas.offsetWidth;
      pointer.y = ((e.clientY - box.top) / box.height) * canvas.offsetHeight;
      pointer.on = e.pointerType === 'mouse';
    };
    const leave = () => void (pointer.on = false);
    const scatter = (e: MouseEvent) => {
      if (made < 0.9) return;
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left - box.width / 2;
      const y = e.clientY - box.top - ROOM - (box.height - ROOM * 2) * 0.56;
      for (const f of feathers) {
        // Away from the press, hardest for the nearest and the lightest.
        const [bx, by] = bone(f.u);
        const [ax, ay] = [bx * size * f.side - x, by * size - y + f.length * size * 0.4];
        const far = Math.hypot(ax, ay) || 1;
        const push = (size * 1.5 * (0.5 + rand() * 0.7)) / (1 + (far / size) * 1.6) / (0.75 + f.length);
        f.vx += (ax / far) * push + (rand() - 0.5) * size * 0.4;
        f.vy += (ay / far) * push - rand() * size * 0.5;
        f.va += (rand() - 0.5) * 9;
        f.dx ||= 0.01;
      }
    };

    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) {
        read();
        wake();
      }
    });
    const box = new ResizeObserver(() => {
      read();
      wake();
    });
    read();
    watch.observe(canvas);
    box.observe(canvas);
    if (!still) {
      scroller.addEventListener('scroll', read, { passive: true });
      canvas.addEventListener('pointermove', point);
      canvas.addEventListener('pointerleave', leave);
      canvas.addEventListener('click', scatter);
    }
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      box.disconnect();
      scroller.removeEventListener('scroll', read);
      canvas.removeEventListener('pointermove', point);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('click', scatter);
    };
  }, [dark, phone, still, brand, at]);

  return (
    <div ref={root} className="relative size-full">
      <canvas ref={canvasRef} role="img" aria-label="Feathers, laid out from the smallest to the largest, becoming a pair of wings" className="absolute inset-x-0 w-full" style={{ top: -ROOM, height: `calc(100% + ${ROOM * 2}px)` }} />
    </div>
  );
}
