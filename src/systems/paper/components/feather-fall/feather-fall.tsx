import { useEffect, useRef } from 'react';
import { useInk } from '../ink';
import { useDark, usePhone, useReduced } from '../theme-hooks';
import { random } from '../dividing-field';
import { barbsOf, drawn, lay, loose } from '../wings';

// The page opens quietly: all of it is there, and one feather comes down on the air and lies on the edge of a frame. It rocks as it
// falls, wide at first and then less, and is slowest at the end. It lies there a moment, then comes apart as the wings in the story do,
// barb by barb from the tip to the quill, and nothing of it is left.

const embedded = document.documentElement.dataset.previewSurface === 'embed';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Seconds before it's let go, in the air, lying there, and coming apart. */
const [WAIT, FALL, LIE, APART] = [0.5, 5.2, 1.2, 2.8];
const END = WAIT + FALL + LIE + APART;
/** How many times it rocks from side to side. */
const ROCKS = 1.75;
/** How wide it is for its length, and how far along it the broadest part is. */
const [WIDTH, BROAD] = [0.19, 0.42];
/** Lying on its quill and its broadest part, the tip is up by this much. */
const LIES = Math.atan((0.64 * WIDTH) / BROAD);
/** Paper to either side, for it to rock over. */
const ASIDE = 150;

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
    // Nowhere to remember it, so it falls.
  }
  return first;
}

export function FeatherFall({ at }: { /** Held at a moment, in seconds from when the page opened, for a picture of it. */ at?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(canvasRef);
  const phone = usePhone();
  const still = useReduced() || embedded;
  const colors = useInk(dark);
  // Seconds since the page opened, kept from one mode to the other.
  const clock = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const frame = canvas?.parentElement;
    if (!canvas || !ctx || !frame) return;
    const held = at !== undefined;
    if (held) clock.current = at;
    else if (still || !isFirst()) clock.current = END;
    const long = phone ? 76 : 112;
    const feather = loose(1, WIDTH, 'barbs');
    drawn(feather, long);
    let [raf, then, w, h, left] = [0, 0, 0, 0, 0];
    const rand = random(5);
    // The tip is the first to go. Each is lifted its own way on the same air.
    const barbs = barbsOf(feather, long).map(b => ({ ...b, wait: (1 - b.u) * 0.58 + rand() * 0.1, away: 16 + rand() * 40, up: 22 + rand() * 46, spin: (rand() - 0.5) * 2.2, sway: rand() * 6 }));

    const measure = () => {
      const box = frame.getBoundingClientRect();
      // From the top of the section to the frame's own top edge. On a phone there are words over the frame and room beside it, so there it
      // falls down the room, to the rule under the frame.
      const top = phone ? box.top - 20 : (frame.closest('section')?.getBoundingClientRect().top ?? box.top - 200);
      const edge = phone ? box.bottom + (parseFloat(getComputedStyle(frame.parentElement!).rowGap) || 0) : box.top;
      // Never past the window's edge, or the page would scroll sideways.
      left = Math.min(ASIDE, box.left);
      w = Math.round(left + box.width + Math.min(phone ? Infinity : ASIDE, document.documentElement.clientWidth - box.right));
      h = Math.round(edge - top) + 12;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      Object.assign(canvas.style, { left: `${-left - frame.clientLeft}px`, top: `${top - box.top - frame.clientTop}px`, width: `${w}px`, height: `${h}px` });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (now: number) => {
      raf = 0;
      const dt = then ? Math.min(40, now - then) / 1000 : 0;
      then = now;
      if (!held) clock.current = Math.min(END, clock.current + dt);
      const gone = 1 - clamp((clock.current - WAIT) / FALL);

      // Where its middle is, at rest: the quill near the right, the tip to the left of it.
      const rest = { x: (phone ? w - 44 : left + frame.offsetWidth * 0.9) - Math.cos(LIES) * long * 0.5, y: h - 12 - Math.sin(LIES) * long * 0.5 };
      const rock = gone * ROCKS * Math.PI * 2;
      const loosely = gone ** 0.75;
      const x = rest.x + Math.sin(rock) * (phone ? 22 : 78) * loosely;
      const y = rest.y - (phone ? rest.y - 30 : rest.y + long * 0.6) * gone ** 1.35 - Math.sin(rock) ** 2 * (phone ? 8 : 16) * loosely;
      const turn = LIES + Math.cos(rock) * 0.62 * loosely;

      ctx.clearRect(0, 0, w, h);
      // With nothing over it to come out from behind, it comes into sight.
      canvas.style.opacity = phone ? String(clamp((1 - gone) * 6)) : '';
      const apart = clamp((clock.current - WAIT - FALL - LIE) / APART);
      const put = (dx = 0, dy = 0) => {
        ctx.save();
        ctx.translate(x + dx, y + dy);
        ctx.scale(-1, 1);
        ctx.rotate(-turn);
        // It shows more of its edge as it tips.
        ctx.scale(1, 1 - 0.5 * loosely * Math.abs(Math.sin(rock * 0.5 + 0.6)));
        ctx.translate(-long * 0.5, 0);
        ctx.lineJoin = ctx.lineCap = 'round';
      };
      if (clock.current >= WAIT && !apart) {
        put();
        lay(ctx, feather, colors, dark);
        ctx.restore();
      } else if (apart && apart < 1) {
        const gone = barbs.map(b => clamp((apart - b.wait) / 0.32));
        ctx.strokeStyle = colors.ink;
        // What's still on the shaft is one piece, so no seams show.
        const whole = new Path2D();
        barbs.forEach((b, i) => !gone[i] && whole.addPath(b.vane));
        put();
        ctx.fillStyle = colors.bg;
        ctx.fill(whole);
        ctx.restore();
        barbs.forEach((b, i) => {
          const k = gone[i];
          if (k === 1) return;
          const far = k ** 1.4;
          put(-b.away * far + Math.sin(k * 5 + b.sway) * 5 * far, -b.up * far);
          ctx.translate(...b.mid);
          ctx.rotate(b.spin * far);
          ctx.translate(-b.mid[0], -b.mid[1]);
          const left = 1 - smooth(k);
          ctx.globalAlpha = left * 0.75;
          ctx.lineWidth = 0.6;
          ctx.stroke(b.line);
          // Its bit of the outline is gone as soon as it's loose, so it's a hair and not a hook.
          ctx.globalAlpha = 1 - smooth(clamp(k * 3.5));
          ctx.lineWidth = 1;
          ctx.stroke(b.edge);
          ctx.restore();
        });
        // The shaft follows them down to the quill.
        put();
        ctx.globalAlpha = 0.75 * (1 - smooth(clamp((apart - 0.72) / 0.28)));
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(long * 0.985 * (1 - 0.9 * smooth(clamp((apart - 0.06) / 0.8))), 0);
        ctx.stroke();
        ctx.restore();
      }
      if (!held && clock.current < END) wake();
    };
    const wake = () => {
      raf ||= requestAnimationFrame(render);
    };

    const size = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(now => {
        measure();
        render(now);
      });
    });
    size.observe(frame);
    size.observe(frame.closest('section') ?? frame);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
    };
  }, [still, dark, phone, colors, at]);

  // Once it has been seen to fall, coming back from another page finds it gone.
  useEffect(() => () => void (clock.current >= WAIT && (first = false)), []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute max-w-none" />;
}
