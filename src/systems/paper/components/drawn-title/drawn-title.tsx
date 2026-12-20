import { useEffect, useRef, useState } from 'react';
import { random } from '../dividing-field';
import { useInk } from '../ink';
import { useDark, useReduced } from '../theme-hooks';

// The name, made of barbs. They come in loose on the breeze, each lies down as one line of the hatching that fills the letters, and the
// ink follows them across. It's the feather's story before the feather is drawn: nature, altered. The letters are real type; a canvas
// over them holds only the barbs, and how much of the type shows is a mask.

const embedded = document.documentElement.dataset.previewSurface === 'embed';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

// In seconds: how long a barb is in the air, how far apart the first and last set off, and when the ink starts and how long it takes.
const [FLIGHT, SPREAD, POUR, POURED] = [1.25, 0.75, 1.35, 0.9];
/** After a press, when the ink comes back. */
const BACK = 1.7;
/** Room over and under the words for what's in the air. */
const ROOM = 170;

let first: boolean | undefined;
/** Once for each load of the window. A page in a frame of its own is loaded again each time it's come back to, so the window is asked. */
function isFirst() {
  if (first !== undefined) return first;
  first = true;
  try {
    const load = String(Math.round((window.top ?? window).performance.timeOrigin));
    first = sessionStorage.getItem('opened') !== load;
    sessionStorage.setItem('opened', load);
  } catch {
    // Nowhere to remember it, so it plays.
  }
  return first;
}

/** Whether this load of the page is the one that opens. */
export function useOpening() {
  const [opening] = useState(() => !embedded && isFirst() && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => () => void (first = false), []);
  return opening;
}

/** One line of the hatching: its middle, half its length, and where it's been pushed. */
type Barb = { x: number; y: number; half: number; wait: number; fromX: number; fromY: number; spin: number; wave: number; bow: number; dx: number; dy: number; da: number; vx: number; vy: number; va: number };

/** The letters as hatching: every line at 45 degrees, cut where it leaves a letter. */
function hatch(words: HTMLElement, left: number, top: number, wide: number): { barbs: Barb[]; size: number; x0: number; x1: number } | null {
  const text = words.firstChild;
  if (!text?.textContent) return null;
  const css = getComputedStyle(words);
  const size = parseFloat(css.fontSize);
  const all = words.getBoundingClientRect();
  const [w, h] = [Math.ceil(all.width), Math.ceil(all.height)];
  const sheet = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = sheet.getContext('2d', { willReadFrequently: true });
  if (!ctx || !w || !h) return null;
  ctx.font = `${css.fontWeight} ${size}px ${css.fontFamily}`;
  const range = document.createRange();
  // Each letter where the page has set it, so the kerning is the page's own.
  for (let i = 0; i < text.textContent.length; i++) {
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const box = range.getBoundingClientRect();
    const m = ctx.measureText('M');
    const middle = box.top - all.top + (box.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    ctx.fillText(text.textContent[i], box.left - all.left, middle + m.fontBoundingBoxAscent);
  }
  const { data } = ctx.getImageData(0, 0, w, h);
  const rand = random(5);
  const barbs: Barb[] = [];
  const pitch = Math.max(3, size / 30);
  const add = (x: number, y: number, long: number) => {
    const px = all.left - left + x;
    barbs.push({
      x: px, y: all.top - top + y, half: long / 2,
      wait: (x / w) * 0.6 + rand() * 0.4,
      fromX: -40 - rand() * wide * 0.3, fromY: all.top - top + h * 0.5 + (rand() - 0.5) * ROOM * 2.1,
      spin: (rand() - 0.5) * 9, wave: rand() * 6.3, bow: (rand() - 0.5) * 1.4,
      dx: 0, dy: 0, da: 0, vx: 0, vy: 0, va: 0,
    });
  };
  for (let c = 0; c < w + h; c += pitch * Math.SQRT2) {
    let run = -1;
    const from = Math.max(0, Math.ceil(c - h + 1));
    const to = Math.min(w - 1, Math.floor(c));
    for (let x = from; x <= to + 1; x++) {
      const y = Math.round(c - x);
      const inside = x <= to && y >= 0 && y < h && data[(y * w + x) * 4 + 3] > 110;
      if (inside && run < 0) run = x;
      if (!inside && run >= 0) {
        const mid = (run + x - 1) / 2;
        if (x - run > 1) add(mid, c - mid, (x - run) * Math.SQRT2);
        run = -1;
      }
    }
  }
  return { barbs, size, x0: all.left - left, x1: all.right - left };
}

export function DrawnTitle({ children, className = '', opens = false }: { children: string; className?: string; /** Comes in on the breeze. */ opens?: boolean }) {
  const root = useRef<HTMLHeadingElement>(null);
  const wordsRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(root);
  const still = useReduced() || embedded;
  const { ink } = useInk(dark);
  // Kept between effects, so a change of mode doesn't play it again.
  const played = useRef(!opens);

  useEffect(() => {
    const [el, words, canvas] = [root.current, wordsRef.current, canvasRef.current];
    const ctx = canvas?.getContext('2d');
    if (!el || !words || !canvas) return;
    const show = () => {
      words.style.opacity = '';
      words.style.maskImage = '';
    };
    if (still || !ctx) {
      show();
      return;
    }
    let made: ReturnType<typeof hatch> = null;
    let [raf, then, clock, live, held] = [0, 0, 0, true, 0];
    let mode: 'open' | 'rest' | 'gust' = played.current ? 'rest' : 'open';
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, on: false };

    const measure = () => {
      const box = el.getBoundingClientRect();
      const wide = document.documentElement.clientWidth;
      Object.assign(canvas.style, { left: `${-box.left}px`, top: `${-ROOM}px`, width: `${wide}px`, height: `${box.height + ROOM * 2}px` });
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(wide * dpr);
      canvas.height = Math.round((box.height + ROOM * 2) * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      made = hatch(words, 0, box.top - ROOM, wide);
    };

    const render = (now: number) => {
      raf = 0;
      if (!made) return;
      const dt = then ? Math.min(40, now - then) / 1000 : 0;
      then = now;
      clock += dt;
      const { barbs, size, x0, x1 } = made;
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      ctx.strokeStyle = ink;
      ctx.lineCap = 'round';

      // How far across the ink has come, with a soft edge.
      const soft = size * 1.6;
      const begun = mode === 'open' ? POUR : BACK;
      const poured = mode === 'rest' ? 1 : smooth(clamp((clock - begun) / POURED));
      const front = mix(x0 - soft, x1 + soft, poured);
      const reach = size * 1.05;
      held += ((pointer.on && mode === 'rest' ? 1 : 0) - held) * (1 - Math.exp(-dt * 9));
      if (held < 0.004 && !pointer.on) held = 0;
      const off = canvas.getBoundingClientRect();
      const shell = words.getBoundingClientRect();
      if (mode !== 'rest') {
        const at = front - (shell.left - off.left);
        words.style.maskImage = `linear-gradient(90deg, black ${at - soft / 2}px, transparent ${at + soft / 2}px)`;
      } else if (held) {
        words.style.maskImage = `radial-gradient(circle ${reach}px at ${pointer.x - (shell.left - off.left)}px ${pointer.y - (shell.top - off.top)}px, rgb(0 0 0 / ${1 - held}) 30%, black)`;
      } else words.style.maskImage = '';
      words.style.opacity = '';

      const pull = Math.exp(-dt * (mode === 'gust' ? 2.6 : 8));
      const stiff = mode === 'gust' ? (clock < 0.35 ? 0 : 26) : 130;
      let moving = 0;
      for (const b of barbs) {
        const p = mode === 'open' ? clamp((clock - b.wait * SPREAD) / FLIGHT) : 1;
        if (!p) continue;
        const k = 1 - (1 - p) ** 3;
        const loose = 1 - k;
        let alpha = mode === 'rest' ? 0 : 1 - clamp((front - b.x) / soft + 0.5);
        if (mode === 'rest') {
          const [rx, ry] = [b.x - pointer.x, b.y - pointer.y];
          const far = Math.hypot(rx, ry) || 1;
          alpha = held * (1 - clamp((far / reach - 0.3) / 0.7));
          if (pointer.on) {
            const near = Math.exp(-((far / (reach * 0.5)) ** 2));
            b.vx += ((rx / far) * 900 + pointer.vx * 160) * near * dt;
            b.vy += ((ry / far) * 900 + pointer.vy * 160) * near * dt;
            b.va += (b.bow * 22 + pointer.vx * 0.5) * near * dt;
          }
        }
        b.vx = (b.vx - b.dx * stiff * dt) * pull;
        b.vy = (b.vy - b.dy * stiff * dt) * pull;
        b.va = (b.va - b.da * stiff * dt) * pull;
        b.dx += b.vx * dt;
        b.dy += b.vy * dt;
        b.da += b.va * dt;
        moving = Math.max(moving, Math.abs(b.dx) + Math.abs(b.dy));
        if (alpha < 0.01) continue;
        // Out in the air it's a barb, bowed and no shorter than can be seen. Down, it's a straight line of hatching.
        const air = Math.max(loose, clamp(Math.hypot(b.dx, b.dy) / 60));
        const half = mix(b.half, Math.max(b.half, size * 0.09), air);
        const bend = half * b.bow * air;
        const x = mix(b.fromX, b.x, k) + b.dx;
        const y = mix(b.fromY, b.y, k) + b.dy + Math.sin(p * 5 + b.wave) * 46 * loose;
        const a = -Math.PI / 4 + b.spin * loose + b.da;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        ctx.globalAlpha = alpha * Math.min(1, p * 4);
        ctx.lineWidth = Math.max(1.1, size / 68);
        ctx.beginPath();
        ctx.moveTo(x - c * half, y - s * half);
        ctx.quadraticCurveTo(x - s * bend * 2, y + c * bend * 2, x + c * half, y + s * half);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;
      if (mode !== 'rest' && poured === 1) {
        mode = 'rest';
        played.current = true;
        for (const b of barbs) b.dx = b.dy = b.da = b.vx = b.vy = b.va = 0;
      }
      if (mode !== 'rest' || held || pointer.on || moving > 0.3) wake();
      else then = 0;
    };
    const wake = () => {
      raf ||= requestAnimationFrame(render);
    };

    const point = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const [x, y] = [e.clientX - box.left, e.clientY - box.top];
      if (pointer.on) {
        pointer.vx = x - pointer.x;
        pointer.vy = y - pointer.y;
      }
      pointer.x = x;
      pointer.y = y;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      point(e);
      pointer.on = true;
      wake();
    };
    const leave = () => void (pointer.on = false);
    const gust = (e: MouseEvent) => {
      if (mode !== 'rest' || !made || window.getSelection()?.toString()) return;
      point(e as PointerEvent);
      mode = 'gust';
      clock = held = 0;
      for (const b of made.barbs) {
        const [rx, ry] = [b.x - pointer.x, b.y - pointer.y];
        const far = Math.hypot(rx, ry) || 1;
        const push = made.size * (3 + b.wave * 1.6) * Math.exp(-far / (made.size * 5));
        b.vx += (rx / far) * push + made.size * (1 + Math.abs(b.spin) * 0.3);
        b.vy += (ry / far) * push + Math.sin(b.wave * 3) * made.size * 3;
        b.va += b.spin * 1.4;
      }
      wake();
    };

    const size = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(now => {
        measure();
        render(now);
      });
    });
    // The letters can't be traced until they're in their own face.
    Promise.race([document.fonts.load(getComputedStyle(words).font, children), new Promise(r => setTimeout(r, 1200))]).catch(() => undefined).then(() => {
      if (live) size.observe(el);
    });
    words.addEventListener('pointermove', move);
    words.addEventListener('pointerleave', leave);
    words.addEventListener('click', gust);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      size.disconnect();
      words.removeEventListener('pointermove', move);
      words.removeEventListener('pointerleave', leave);
      words.removeEventListener('click', gust);
      // Not before it has played, or the name would show for a moment and then go.
      if (played.current) show();
      else words.style.opacity = '0';
    };
  }, [still, ink, children]);

  return (
    <h1 ref={root} className={`relative ${className}`}>
      <span ref={wordsRef} className="inline-block" style={opens ? { opacity: 0 } : undefined}>{children}</span>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute max-w-none" />
    </h1>
  );
}
