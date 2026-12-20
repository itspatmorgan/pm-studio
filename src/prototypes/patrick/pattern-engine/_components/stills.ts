import { useEffect, useState } from 'react';
import { cut } from '@/systems/paper/components/essay-timeline';
import { createPatternRenderer, patternById, type PatternRenderer, type RenderMode, type Settings } from '@/systems/paper/components/pattern-engine';
import type { Sheet } from '@/systems/paper/components/ink';

export type Still = { key: string; pattern: string; seed: number };
type How = { sheet: Sheet; mode: RenderMode; settings?: Partial<Settings>; w: number; h: number; ratio?: number };

/** Wider than it's shown, for a drawing that's composed off to one side. */
export const room = (pattern: string, shape: number) => (shape < 1.3 ? cut(pattern) : { by: 1, left: 0 });

/** Draws stills one after another on one canvas off the page, and hands over each as it's done. Returns how to stop. */
export function drawStills(stills: Still[], { sheet, mode, settings = {}, w, h, ratio = 1 }: How, done: (key: string, picture: HTMLCanvasElement) => void) {
  const canvas = document.createElement('canvas');
  const queue = [...stills];
  let renderer: PatternRenderer | undefined;
  let frame = 0;
  const next = () => {
    const still = queue.shift();
    if (!still) return;
    const { by, left } = room(still.pattern, w / h);
    const options = { pattern: patternById(still.pattern)!, seed: still.seed, theme: sheet.dark ? 'dark' : 'light', mode, settings, colors: { bg: sheet.bg, ink: sheet.line } } as const;
    try {
      canvas.width = w * ratio * by;
      canvas.height = h * ratio;
      // Off the page a canvas has no box, so it's measured by its own pixels.
      if (!renderer) renderer = createPatternRenderer(canvas, { ...options, motion: false, pointer: false, maxPixelRatio: 1 });
      else renderer.set(options);
    } catch {
      return; // No WebGL2: the sheets stay blank.
    }
    renderer.renderAt();
    const out = Object.assign(document.createElement('canvas'), { width: w * ratio, height: h * ratio });
    out.getContext('2d')!.drawImage(canvas, -left * w * ratio, 0);
    done(still.key, out);
    frame = requestAnimationFrame(next);
  };
  frame = requestAnimationFrame(next);
  return () => {
    cancelAnimationFrame(frame);
    renderer?.dispose();
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  };
}

/** The same, as pictures for a page. The last ones stay up until each is drawn again. */
export function useStills(stills: Still[], how: How | null) {
  const [pictures, setPictures] = useState<Record<string, string>>({});
  const key = JSON.stringify([stills, how]);
  useEffect(() => {
    if (!how) return;
    let stop: (() => void) | undefined;
    // A setting being moved changes many times a second.
    const wait = window.setTimeout(() => {
      stop = drawStills(stills, how, (k, c) => setPictures(p => ({ ...p, [k]: c.toDataURL('image/webp', 0.9) })));
    }, 120);
    return () => {
      clearTimeout(wait);
      stop?.();
    };
  }, [key]);
  return pictures;
}
