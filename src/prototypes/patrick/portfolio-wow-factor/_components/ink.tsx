import { forwardRef, useImperativeHandle, useRef } from 'react';

// The page turn: ink in the mark's pixels. Squares on the mark's own rhythm (a five-unit square on a seven-unit step)
// spread across the page from the side you're turning from until they touch and the page is ink, then the new page
// shows through as they shrink away in the same direction. Under reduced motion, pages cross-fade instead.

export type InkTurnHandle = {
  /** Plays a turn. `swap` runs at the moment the page is fully inked; the promise settles when the turn is done. */
  play: (direction: 1 | -1, swap: () => void) => Promise<void>;
};

const STEP = 28; // one cell, in CSS pixels
const SPREAD = 300; // how long the ink takes to cross the page, ms
const GROW = 170; // how long one square takes to open or close, ms

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export const InkTurn = forwardRef<InkTurnHandle>(function InkTurn(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    play(direction, swap) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        swap();
        return Promise.resolve();
      }
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ink = getComputedStyle(canvas).color;
      const cols = Math.ceil(rect.width / STEP) + 1;
      const rows = Math.ceil(rect.height / STEP) + 1;
      // Each cell's start: by how far it is from the edge you're turning from, with a little grain.
      const delays = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const across = direction === 1 ? 1 - c / cols : c / cols;
          delays[r * cols + c] = across * SPREAD + Math.random() * 90 + (r / rows) * 40;
        }
      const inEnd = SPREAD + 130 + GROW;
      return new Promise<void>(resolve => {
        let start = 0;
        let swapped = false;
        const frame = (now: number) => {
          start ||= now;
          const t = now - start;
          ctx.clearRect(0, 0, rect.width, rect.height);
          ctx.fillStyle = ink;
          const closing = t > inEnd;
          if (closing && !swapped) {
            swapped = true;
            swap();
          }
          let done = closing;
          for (let r = 0; r < rows; r++)
            for (let c = 0; c < cols; c++) {
              const d = delays[r * cols + c];
              const k = closing ? 1 - ease((t - inEnd - d) / GROW) : ease((t - d) / GROW);
              if (closing && k > 0) done = false;
              if (k <= 0) continue;
              // At rest a square is 5/7 of its step, like the mark's pixels; fully open it touches its neighbors.
              const size = STEP * (k < 0.999 ? (5 / 7) * k + (2 / 7) * k * k : 1.02);
              const x = c * STEP + (STEP - size) / 2;
              const y = r * STEP + (STEP - size) / 2;
              ctx.beginPath();
              ctx.roundRect(x, y, size, size, Math.min(3, size * 0.12));
              ctx.fill();
            }
          if (closing && done) {
            ctx.clearRect(0, 0, rect.width, rect.height);
            resolve();
            return;
          }
          requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      });
    },
  }));

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 size-full text-foreground" />;
});
