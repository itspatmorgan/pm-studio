import { useEffect, useRef } from 'react';
import { random } from '../dividing-field';
import { useInk } from '../ink';
import { useDark, usePhone, useReduced } from '../theme-hooks';
import { barbsOf, drawn, lay, loose } from '../wings';

// “The wax softens,” and that's all of the fall that's drawn. Once, as the words about the sun are read, one feather drifts down in the
// margin beside them, and on the way it comes loose, barb by barb from the tip, until nothing is left. No one falls; a feather does,
// and then it's gone, as on Home. Nothing is left on the page afterward.

const embedded = typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Seconds: after it's seen, before it's let go; in the air whole; coming apart while it still falls. */
const [WAIT, WHOLE, APART] = [0.6, 2, 4.4];
const END = WAIT + WHOLE + APART;

/** Put it in a positioned box, the words it goes with. It falls beside them, in the margin to their right, and only where there's one. */
export function Wax() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(canvasRef);
  const phone = usePhone();
  const still = useReduced() || embedded;
  const colors = useInk(dark);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const frame = canvas?.parentElement;
    if (!canvas || !ctx || !frame || still || phone) return;
    const long = 112;
    const feather = loose(1, 0.19, 'stock');
    drawn(feather, long);
    const rand = random(8);
    const barbs = barbsOf(feather, long).map(b => ({ ...b, wait: (1 - b.u) * 0.7 + rand() * 0.12, drop: 30 + rand() * 70, drift: (rand() - 0.5) * 40, spin: (rand() - 0.5) * 2.4 }));
    let [raf, then, clock, going] = [0, 0, 0, false];

    const render = (now: number) => {
      raf = 0;
      const dt = then ? Math.min(40, now - then) / 1000 : 0;
      then = now;
      clock = Math.min(END, clock + dt);
      const [w, h] = [canvas.offsetWidth, canvas.offsetHeight];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr)) [canvas.width, canvas.height] = [Math.round(w * dpr), Math.round(h * dpr)];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const k = clamp((clock - WAIT) / (WHOLE + APART));
      if (clock < WAIT || k >= 1) return clock < END && wake();
      // Down the margin, rocking less as it slows, and coming into sight as it starts.
      const rock = k * 1.6 * Math.PI * 2;
      const x = w * 0.42 + Math.sin(rock) * 34 * (1 - k * 0.6);
      const y = h * 0.08 + (h * 0.72 - h * 0.08) * smooth(k) - Math.sin(rock) ** 2 * 10;
      const turn = 0.3 + Math.cos(rock) * 0.55 * (1 - k * 0.5);
      const apart = clamp((clock - WAIT - WHOLE) / APART);
      ctx.globalAlpha = clamp(k * 8);
      const put = (dx = 0, dy = 0) => {
        ctx.save();
        ctx.translate(x + dx, y + dy);
        ctx.rotate(turn);
        ctx.scale(1, 1 - 0.45 * Math.abs(Math.sin(rock * 0.5 + 0.6)) * (1 - k));
        ctx.translate(-long * 0.5, 0);
        ctx.lineJoin = ctx.lineCap = 'round';
      };
      if (!apart) {
        put();
        lay(ctx, feather, colors, dark);
        ctx.restore();
      } else {
        const gone = barbs.map(b => clamp((apart - b.wait) / 0.3));
        const whole = new Path2D();
        barbs.forEach((b, i) => !gone[i] && whole.addPath(b.vane));
        put();
        ctx.fillStyle = colors.stock;
        ctx.fill(whole);
        ctx.restore();
        ctx.strokeStyle = colors.ink;
        barbs.forEach((b, i) => {
          const g = gone[i];
          if (g === 1) return;
          const far = g ** 1.3;
          // Loose, it falls faster than the feather and drifts its own way.
          put(b.drift * far, b.drop * far);
          ctx.translate(...b.mid);
          ctx.rotate(b.spin * far);
          ctx.translate(-b.mid[0], -b.mid[1]);
          ctx.globalAlpha = (1 - smooth(g)) * 0.75;
          ctx.lineWidth = 0.6;
          ctx.stroke(b.line);
          ctx.globalAlpha = 1 - smooth(clamp(g * 3.5));
          ctx.lineWidth = 1;
          ctx.stroke(b.edge);
          ctx.restore();
        });
        put();
        ctx.globalAlpha = 0.75 * (1 - smooth(clamp((apart - 0.7) / 0.3)));
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(long * 0.985 * (1 - 0.9 * smooth(clamp((apart - 0.05) / 0.85))), 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (clock < END) wake();
    };
    const wake = () => void (raf ||= requestAnimationFrame(render));
    // Once, when the words are mostly on screen.
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !going) {
        going = true;
        watch.disconnect();
        wake();
      }
    }, { threshold: 0.9 });
    watch.observe(frame);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
    };
  }, [still, phone, dark, colors]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute top-[-3rem] left-[calc(100%+2rem)] hidden h-[calc(100%+12rem)] w-[14rem] lg:block" />;
}
