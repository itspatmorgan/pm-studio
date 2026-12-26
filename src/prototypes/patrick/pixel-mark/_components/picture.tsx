import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Sheet } from '@/systems/uads/components/ink';
import { Turning, type Pictures } from '@/systems/uads/components/pixel-field';
import { away, draw, measure, pictures, pixelAt, type Look, type Moment } from './mark';

const still = () => document.documentElement.dataset.previewSurface === 'embed';

/** Runs `frame` while the canvas can be seen, or once for each change when nothing is to move. */
function useDrawn(canvas: RefObject<HTMLCanvasElement | null>, plays: boolean, frame: (ctx: CanvasRenderingContext2D, w: number, h: number, now: number, dt: number, images: Pictures) => void) {
  const latest = useRef(frame);
  latest.current = frame;
  const once = useRef<() => void>(() => {});
  useEffect(() => {
    const el = canvas.current!;
    let raf = 0;
    let before = 0;
    const paint = (now: number) => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) [el.width, el.height] = [Math.round(w * dpr), Math.round(h * dpr)];
      const ctx = el.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dt = before ? Math.min(50, now - before) : 0;
      before = now;
      latest.current(ctx, w, h, now, dt, images);
    };
    const images = pictures(() => !plays && paint(performance.now()));
    once.current = () => void (!plays && paint(performance.now()));
    const tick = (now: number) => {
      paint(now);
      raf = requestAnimationFrame(tick);
    };
    // On the next frame, since what's drawn on is given its size here too.
    let sized = 0;
    const size = new ResizeObserver(() => {
      cancelAnimationFrame(sized);
      sized = requestAnimationFrame(paint);
    });
    size.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      before = 0;
      if (e.isIntersecting && plays) raf = requestAnimationFrame(tick);
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(sized);
      size.disconnect();
      seen.disconnect();
    };
  }, [canvas, plays]);
  useEffect(() => once.current());
}

/** The mark somewhere it's used, in whatever look it has now. */
export function Used({ look, sheet, moves, className = '' }: { look: Look; sheet: Sheet; moves: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useDrawn(canvas, moves && look.motion !== 'still' && !still(), (ctx, w, h, now, _, images) => draw(ctx, moves ? look : { ...look, motion: 'still' }, sheet, w, h, { clock: moves ? now : 0 }, images));
  return <canvas ref={canvas} aria-hidden="true" className={`block min-h-0 min-w-0 ${className}`} />;
}

const CHANGE = 560;
type Pull = { x: number; y: number; vx: number; vy: number };

/** The mark on the sheet, to be handled. A part comes away when it's pulled, with the others after it, and they all spring back. Given another mark, it turns into it. */
export function Held({ look, label, sheet, moves, reduced, picked, onPick, moment }: { look: Look; label: string; sheet: Sheet; moves: boolean; reduced: boolean; picked: number | null; onPick: (i: number | null) => void; /** Left holding what's on screen, for saving. */ moment: RefObject<Moment> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  const lean = useRef({ x: 0, y: 0, on: 0, tx: 0, ty: 0, over: false });
  // They come together as it opens.
  const pulls = useRef<Pull[]>(away.map(([x, y]) => (reduced || still() ? { x: 0, y: 0, vx: 0, vy: 0 } : { x: x * 9, y: y * 9, vx: 0, vy: 0 })));
  const hold = useRef<{ i: number; from: { x: number; y: number }; to: { x: number; y: number }; moved: boolean } | null>(null);
  const changes = useRef(look.ways.map(way => ({ to: way, from: way, at: -1e6 })));
  const shown = useRef(look);
  const [turning] = useState(() => new Turning(look.mark));

  // Each part changes by itself, one just after another.
  useEffect(() => {
    let n = 0;
    look.ways.forEach((way, i) => {
      const c = changes.current[i];
      if (c.to !== way) changes.current[i] = { from: c.to, to: way, at: performance.now() + n++ * 80 };
    });
  }, [look.ways]);

  const live = !reduced && !still();
  useDrawn(canvas, live, (ctx, w, h, now, dt, images) => {
    turning.turn(look.mark, live ? now : undefined);
    const parts = turning.parts(now);
    if (moves) clock.current += dt;
    const l = lean.current;
    const k = 1 - Math.exp(-dt / 110);
    l.x += (l.tx - l.x) * k;
    l.y += (l.ty - l.y) * k;
    l.on += ((l.over && !hold.current && look.motion !== 'scatter' ? 1 : 0) - l.on) * k;
    // Its size, gap and number glide to what they've been set to.
    const was = shown.current;
    const g = live ? 1 - Math.exp(-dt / 90) : 1;
    const to = (a: number, b: number) => (Math.abs(b - a) < 0.002 ? b : a + (b - a) * g);
    const now_ = { ...look, size: to(was.size, look.size), gap: to(was.gap, look.gap), across: to(was.across, look.across) };
    shown.current = now_;
    // The one that's held goes where it's taken. The rest follow, each a little less than the one before.
    const held = hold.current;
    for (let step = 0; step < 4; step++) {
      const s = dt / 4000;
      pulls.current.forEach((p, i) => {
        if (held?.i === i) return void Object.assign(p, held.to, { vx: 0, vy: 0 });
        const share = held ? 0.42 / Math.abs(held.i - i) : 0;
        const [tx, ty] = held ? [held.to.x * share, held.to.y * share] : [0, 0];
        p.vx += ((tx - p.x) * 240 - p.vx * 13) * s;
        p.vy += ((ty - p.y) * 240 - p.vy * 13) * s;
        p.x += p.vx * s;
        p.y += p.vy * s;
      });
    }
    moment.current = live ? { parts, clock: clock.current, pulled: pulls.current.map(({ x, y }) => ({ x, y })), lean: { x: l.x, y: l.y, on: l.on } } : { parts, clock: 0 };
    draw(ctx, live ? now_ : { ...now_, motion: 'still' }, sheet, w, h, { ...moment.current, picked, change: live ? changes.current.map(c => ({ from: c.from, t: Math.max(0, Math.min(1, (now - c.at) / CHANGE)) })) : undefined }, images);
  });

  const point = (e: { clientX: number; clientY: number }) => {
    const box = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top, w: box.width, h: box.height };
  };
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={`The mark: ${label}`}
      className="absolute inset-0 size-full touch-pan-y data-[over=pixel]:cursor-grab data-[over=held]:cursor-grabbing"
      onPointerDown={e => {
        const p = point(e);
        const i = pixelAt(look, p.w, p.h, p.x, p.y);
        if (i === null) return onPick(null);
        e.currentTarget.setPointerCapture(e.pointerId);
        hold.current = { i, from: p, to: { x: 0, y: 0 }, moved: false };
      }}
      onPointerMove={e => {
        const p = point(e);
        const held = hold.current;
        if (held) {
          const { unit } = measure(look, p.w, p.h);
          if (Math.hypot(p.x - held.from.x, p.y - held.from.y) > 4) held.moved = true;
          if (held.moved && !reduced) held.to = { x: (p.x - held.from.x) / unit, y: (p.y - held.from.y) / unit };
        } else if (e.pointerType === 'mouse') Object.assign(lean.current, { tx: (p.x / p.w) * 2 - 1, ty: (p.y / p.h) * 2 - 1, over: true });
        e.currentTarget.dataset.over = held ? 'held' : pixelAt(look, p.w, p.h, p.x, p.y) === null ? '' : 'pixel';
      }}
      onPointerUp={() => {
        const held = hold.current;
        hold.current = null;
        if (held && !held.moved) onPick(picked === held.i ? null : held.i);
      }}
      onPointerCancel={() => void (hold.current = null)}
      onPointerLeave={() => void (lean.current.over = false)}
    />
  );
}
