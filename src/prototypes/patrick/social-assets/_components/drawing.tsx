import { useEffect, useRef } from 'react';
import type { Sheet } from '@/systems/uads/components/ink';

// A still drawing on a canvas as large as what it's in, on one of UADS's papers whatever mode the page is in, since these are files
// that look the same everywhere. A drawing is written once, for any width and height.

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, sheet: Sheet) => void;

export function Drawing({ draw, sheet, className = 'absolute inset-0' }: { draw: Draw; sheet: Sheet; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const [w, h] = [canvas.offsetWidth, canvas.offsetHeight];
    // Twice its size, so it stays crisp in an export at 2x.
    canvas.width = w * 2;
    canvas.height = h * 2;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle = sheet.line;
    draw(ctx, w, h, sheet);
  }, [draw, sheet]);
  return <canvas ref={ref} aria-hidden="true" className={`${className} size-full`} />;
}
