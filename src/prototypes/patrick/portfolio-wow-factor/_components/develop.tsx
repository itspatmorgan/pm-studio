import { useEffect, useRef, type ReactNode } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';

// A frame that develops as it comes into view: the paper covers it in squares on the mark's rhythm (a five-unit
// square on a seven-unit step), and they shrink away in a scattered order, like a picture resolving pixel by pixel.
// Reduced motion shows the frame at once.

const STEP = 16;
const SPREAD = 700;
const SHRINK = 260;

export function Develop({ children, className = '' }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!el || !canvas || !ctx || reduced) return;
    let raf = 0;
    let w = 0;
    let h = 0;
    let order: Float32Array = new Float32Array();
    let cols = 0;
    let rows = 0;
    const paper = () => getComputedStyle(canvas).color;
    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / STEP);
      rows = Math.ceil(h / STEP);
      order = new Float32Array(cols * rows).map(() => Math.random() * SPREAD);
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = paper();
      let left = false;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const k = 1 - Math.min(1, Math.max(0, (t - order[r * cols + c]) / SHRINK));
          if (k <= 0) continue;
          left = true;
          // Full cover touches its neighbours; as it goes it becomes a mark pixel, then nothing.
          const size = k >= 1 ? STEP + 0.5 : STEP * (5 / 7) * k;
          ctx.fillRect(c * STEP + (STEP - size) / 2, r * STEP + (STEP - size) / 2, size, size);
        }
      return left;
    };
    layout();
    draw(0);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        let start = 0;
        const frame = (now: number) => {
          start ||= now;
          if (draw(now - start)) raf = requestAnimationFrame(frame);
          else canvas.style.display = 'none';
        };
        raf = requestAnimationFrame(frame);
      },
      { rootMargin: '0px 0px -18% 0px' },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div ref={root} className={`relative ${className}`}>
      {children}
      {!reduced && <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-background" />}
    </div>
  );
}
