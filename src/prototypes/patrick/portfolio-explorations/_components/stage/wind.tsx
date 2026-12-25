import { useEffect, useRef, useState } from 'react';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import { clamp } from '../living/draw';

// A photo with a secret. Press and hold it, and a single line winds out from your finger and redraws it, heavy where the photo
// is dark and fine where it's light. Move while you hold to loosen or tighten the turns; let go and it unwinds. It's the
// labyrinth Daedalus built, and the way his story ends.

type Held = { x: number; y: number };
const PITCH = 8;

/** Draws the whole line once. What shows of it is a circle that grows, so winding costs nothing more. */
function wind(canvas: HTMLCanvasElement, img: HTMLImageElement, keep: [number, number], at: Held, pitch: number, dark: boolean) {
  const [w, h] = [canvas.offsetWidth, canvas.offsetHeight];
  const ctx = canvas.getContext('2d');
  if (!ctx || !w || !img.naturalWidth) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  // The photo's tones, cut the way the page cuts it.
  const K = 3;
  const [tw, th] = [Math.ceil(w / K), Math.ceil(h / K)];
  const small = document.createElement('canvas');
  small.width = tw;
  small.height = th;
  const read = small.getContext('2d', { willReadFrequently: true });
  if (!read) return;
  const s = Math.max(tw / img.naturalWidth, th / img.naturalHeight);
  read.drawImage(img, (tw - img.naturalWidth * s) * keep[0], (th - img.naturalHeight * s) * keep[1], img.naturalWidth * s, img.naturalHeight * s);
  const px = read.getImageData(0, 0, tw, th).data;
  const style = getComputedStyle(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = style.backgroundColor;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = style.color;
  const WEIGHTS = 18;
  const paths = Array.from({ length: WEIGHTS }, () => new Path2D());
  const far = Math.hypot(Math.max(at.x, w - at.x), Math.max(at.y, h - at.y));
  let [lx, ly] = [at.x, at.y];
  for (let a = 0.3, r = 0; r < far; a += Math.min(0.3, 2.4 / Math.max(2, r))) {
    r = (pitch * a) / (Math.PI * 2);
    const x = at.x + r * Math.cos(a);
    const y = at.y + r * Math.sin(a);
    if (x > -9 && y > -9 && x < w + 9 && y < h + 9) {
      const i = (Math.min(th - 1, Math.max(0, Math.round(y / K))) * tw + Math.min(tw - 1, Math.max(0, Math.round(x / K)))) * 4;
      const l = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
      const heavy = dark ? clamp((l - 0.08) / 0.84) ** 1.5 : clamp((0.9 - l) / 0.82) ** 1.15;
      const p = paths[Math.round(heavy * (WEIGHTS - 1))];
      p.moveTo(lx, ly);
      p.lineTo(x, y);
    }
    [lx, ly] = [x, y];
  }
  paths.forEach((p, i) => {
    ctx.lineWidth = Math.max(0.5, (i / (WEIGHTS - 1)) * pitch * 0.9);
    ctx.stroke(p);
  });
}

export function Wind({ src, alt, keep = [0.5, 0.5], self = false, from = [0.5, 0.5], hint, onHold, className = '' }: { src: string; alt: string; keep?: [number, number]; self?: boolean; from?: [number, number]; hint?: boolean; onHold?: () => void; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [near, setNear] = useState(false);
  const state = useRef({ held: false, at: { x: 0, y: 0 }, r: 0, pitch: PITCH, raf: 0, last: 0, dirty: false });
  const look = useRef({ keep, dark, reduced });
  useEffect(() => {
    look.current = { keep, dark, reduced };
  });

  const run = useRef((now: number) => {
    const s = state.current;
    const el = canvas.current;
    s.raf = 0;
    if (!el || !img.current) return;
    if (s.dirty) {
      wind(el, img.current, look.current.keep, s.at, s.pitch, look.current.dark);
      s.dirty = false;
    }
    const dt = s.last ? Math.min(40, now - s.last) : 16;
    s.last = now;
    const far = Math.hypot(el.offsetWidth, el.offsetHeight);
    // It starts slow, as a spring does, and unwinds faster than it winds.
    s.r = look.current.reduced ? (s.held ? far : 0) : s.held ? Math.min(far, s.r + (0.16 + s.r * 0.0017) * dt) : Math.max(0, s.r - (0.5 + s.r * 0.005) * dt);
    el.style.clipPath = `circle(${s.r}px at ${s.at.x}px ${s.at.y}px)`;
    if (s.dirty || (s.held ? s.r < far : s.r > 0)) s.raf = requestAnimationFrame(run.current);
    else s.last = 0;
  });
  const wake = () => void (state.current.raf ||= requestAnimationFrame(run.current));
  const hold = (at: Held) => {
    Object.assign(state.current, { held: true, at, pitch: PITCH, dirty: true });
    wake();
  };
  const free = () => {
    state.current.held = false;
    wake();
  };

  useEffect(() => {
    const s = state.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);
  // The film holds it by itself.
  useEffect(() => {
    const el = canvas.current;
    if (!el || !self) return;
    const go = () => hold({ x: el.offsetWidth * from[0], y: el.offsetHeight * from[1] });
    if (img.current?.complete) go();
    else img.current?.addEventListener('load', go, { once: true });
    return free;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- where it starts is fixed for a scene
  }, [self, dark]);

  return (
    <div
      ref={root}
      data-own
      className={`relative touch-none overflow-hidden select-none ${className}`}
      onContextMenu={e => e.preventDefault()}
      onPointerEnter={() => setNear(true)}
      onPointerLeave={() => setNear(false)}
      onPointerDown={e => {
        if (e.button) return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.setPointerCapture(e.pointerId);
        onHold?.();
        const k = box.width / e.currentTarget.offsetWidth || 1;
        hold({ x: (e.clientX - box.left) / k, y: (e.clientY - box.top) / k });
      }}
      onPointerMove={e => {
        const s = state.current;
        if (!s.held || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const box = e.currentTarget.getBoundingClientRect();
        const k = box.width / e.currentTarget.offsetWidth || 1;
        const next = clamp(PITCH + ((e.clientX - box.left) / k - s.at.x) / 22, 4.5, 24);
        if (Math.abs(next - s.pitch) < 0.2) return;
        s.pitch = next;
        s.dirty = true;
        wake();
      }}
      onPointerUp={free}
      onPointerCancel={free}
    >
      <img ref={img} src={src} alt={alt} draggable={false} className="block size-full object-cover" style={{ objectPosition: `${keep[0] * 100}% ${keep[1] * 100}%` }} />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full bg-background text-foreground" style={{ clipPath: 'circle(0)' }} />
      {hint && <span className={`pointer-events-none absolute bottom-5 left-5 bg-background px-3 py-1.5 text-[13px] transition-opacity duration-300 ${near ? 'opacity-100' : 'opacity-0'}`}>Press and hold</span>}
    </div>
  );
}
