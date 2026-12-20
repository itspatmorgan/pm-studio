import { useEffect, useRef } from 'react';
import { random } from '../dividing-field';
import { useInk } from '../ink';
import { useDark, usePhone, useReduced } from '../theme-hooks';
import { bone, drawn, lay, make, pose } from './feathers';

// What Daedalus does in the line after the one the page opens with: he lays feathers in order, the smallest first, and makes wings.
// They're laid in that row as it comes into view, along a ruled line, and left there long enough to be seen. Then they lift off it,
// smallest first, each to its place on one wing or the other, and the wings beat. They bank toward the pointer, and a press scatters them. Each feather is drawn once and only moved.

const embedded = document.documentElement.dataset.previewSurface === 'embed';
/** Paper over and under the drawing, for feathers that fly off it. */
const ROOM = 96;
const TAU = Math.PI * 2;
/** Seconds to lay the row, to leave it, and to make the wings from it. */
const [LAY, HOLD, MAKE] = [1.2, 0.9, 2.4];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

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
    const pointer = { x: 0, y: 0, on: false };
    let [bank, lift] = [0, 0];
    // How long it's been since the row came into view, and how much of it there is.
    let clock = 0;
    let begun = false;
    let made = still ? (at ?? 1) : 0;
    let size = 0;
    let raf = 0;
    let seen = false;
    let then = 0;

    const read = () => {
      if (still) return;
      const box = canvas.getBoundingClientRect();
      const tall = box.height - ROOM * 2;
      if (window.innerHeight - box.top - ROOM > tall * 0.8) begun = true;
      // Gone by below, it's a row again for the next time.
      else if (box.top + ROOM > window.innerHeight) [begun, clock] = [false, 0];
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
      const span = Math.min(w / 2 / 1.27, h * 1.25);
      if (span !== size) {
        size = span;
        feathers.forEach(f => drawn(f, size));
      }
      if (!still) {
        read();
        if (begun) clock += dt;
        made = clamp((clock - LAY - HOLD) / MAKE);
        const ease = 1 - Math.exp(-dt * 3.5);
        bank += ((pointer.on ? (pointer.x / w - 0.5) * 0.16 : 0) - bank) * ease;
        lift += ((pointer.on ? ((pointer.y - ROOM) / h - 0.5) * 0.12 : 0) - lift) * ease;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, full);
      ctx.strokeStyle = brand.ink;
      ctx.lineJoin = 'round';

      // The line they're laid along.
      const ground = ROOM + h * 0.9;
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
      const cy = ROOM + h * 0.54;
      const t = still ? 0 : now / 1000;
      const aloft = smooth(clamp((made - 0.6) / 0.4));
      // Gentle enough that the tips stay on the canvas at the top of a beat, with the pointer lifting them too.
      const beat = (u: number) => (still ? -0.1 : (-0.05 + 0.11 * Math.sin(t * 1.5 - u * 1.1)) * aloft) + lift * aloft;
      const bob = still ? 0 : Math.sin(t * 1.5 - 0.6) * size * 0.022 * aloft;

      for (const f of feathers) {
        const laid = still ? 1 : smooth(clamp(((clock / LAY) * 1.25 - f.nth) * 4));
        if (!laid) continue;
        const k = smooth(clamp(made * 1.75 - f.nth * 0.75));
        const on = pose(f, size, beat);
        const wx = on.x;
        const wy = on.y + bob;
        let a = on.a;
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
        ctx.translate(mix(rx, px, k) + f.dx, mix(ground - (1 - laid) * 26, py, k) - arc + f.dy);
        ctx.rotate(turn);
        // The broad side of the vane is always the trailing one.
        ctx.scale(1, slim * f.side);
        lay(ctx, f, brand, dark);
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
      const y = e.clientY - box.top - ROOM - (box.height - ROOM * 2) * 0.54;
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
      canvas.addEventListener('pointermove', point);
      canvas.addEventListener('pointerleave', leave);
      canvas.addEventListener('click', scatter);
    }
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      box.disconnect();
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
