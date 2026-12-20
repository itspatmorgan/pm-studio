import { useEffect, useRef } from 'react';
import { useInk } from '../ink';
import { useDark, usePhone, useReduced } from '../theme-hooks';
import { drawn, lay, loose } from '../wings';

// The page opens quietly: all of it is there, and one feather comes down on the air and lies on the edge of a frame. It rocks as it
// falls, wide at first and then less, and is slowest at the end.

const embedded = document.documentElement.dataset.previewSurface === 'embed';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Seconds before it's let go, and in the air. */
const [WAIT, FALL] = [0.5, 5.2];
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

export function FeatherFall() {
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
    if (still || !isFirst()) clock.current = WAIT + FALL;
    const long = phone ? 76 : 112;
    const feather = loose(1, WIDTH, 'barbs');
    drawn(feather, long);
    let [raf, then, w, h, left] = [0, 0, 0, 0, 0];
    let [tip, quick] = [0, 0];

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
      clock.current += dt;
      const gone = 1 - clamp((clock.current - WAIT) / FALL);
      quick += (-tip * 60 - quick * 6) * dt;
      tip += quick * dt;
      if (tip < 0) [tip, quick] = [0, Math.abs(quick) * 0.25];

      // Where its middle is, at rest: the quill near the right, the tip to the left of it.
      const at = { x: (phone ? w - 44 : left + frame.offsetWidth * 0.9) - Math.cos(LIES) * long * 0.5, y: h - 12 - Math.sin(LIES) * long * 0.5 };
      const rock = gone * ROCKS * Math.PI * 2;
      const loosely = gone ** 0.75;
      const x = at.x + Math.sin(rock) * (phone ? 22 : 78) * loosely;
      const y = at.y - (phone ? at.y - 30 : at.y + long * 0.6) * gone ** 1.35 - Math.sin(rock) ** 2 * (phone ? 8 : 16) * loosely;
      const turn = LIES + Math.cos(rock) * 0.62 * loosely + tip;

      ctx.clearRect(0, 0, w, h);
      // With nothing over it to come out from behind, it comes into sight.
      canvas.style.opacity = phone ? String(clamp((1 - gone) * 6)) : '';
      if (clock.current >= WAIT) {
        ctx.save();
        // Stirred, it lifts from the quill, which stays where it is.
        ctx.translate(x + (Math.cos(LIES) - Math.cos(LIES + tip)) * long * 0.5, y + (Math.sin(LIES) - Math.sin(LIES + tip)) * long * 0.5);
        ctx.scale(-1, 1);
        ctx.rotate(-turn);
        // It shows more of its edge as it tips.
        ctx.scale(1, 1 - 0.5 * loosely * Math.abs(Math.sin(rock * 0.5 + 0.6)));
        ctx.translate(-long * 0.5, 0);
        ctx.lineJoin = ctx.lineCap = 'round';
        lay(ctx, feather, colors, dark);
        ctx.restore();
      }
      if (gone || Math.abs(quick) > 0.004 || tip > 0.002) wake();
      else then = 0;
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
    const section = frame.closest('section') ?? frame;
    size.observe(section);
    const stir = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || clock.current < WAIT + FALL) return;
      const box = canvas.getBoundingClientRect();
      const far = Math.hypot(e.clientX - box.left - left - frame.offsetWidth * 0.7, e.clientY - box.bottom);
      const near = Math.exp(-((far / 70) ** 2)) * Math.min(1, Math.hypot(e.movementX, e.movementY) / 14);
      if (near < 0.03) return;
      quick = Math.min(1.6, quick + near * 0.5);
      wake();
    };
    if (!still) section.addEventListener('pointermove', stir);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      section.removeEventListener('pointermove', stir);
    };
  }, [still, dark, phone, colors]);

  // Once it has been seen to fall, coming back from another page finds it lying there.
  useEffect(() => () => void (clock.current >= WAIT && (first = false)), []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute max-w-none" />;
}
