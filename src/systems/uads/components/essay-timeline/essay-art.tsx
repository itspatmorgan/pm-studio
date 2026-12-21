import { useEffect, useRef } from 'react';
import { createPatternRenderer, patternById, type PatternRenderer } from '../pattern-engine';
import { useInk } from '../ink';
import { scrollParent } from '../theme-hooks';
import type { Essay } from './essays';

// An essay's own art, small enough to show every essay's at once. A browser only keeps about sixteen WebGL canvases, so one renderer
// off the page draws them all, a few a frame, each copied to a plain canvas as it nears the window and let go when it's far away.
// Each fades in as it's drawn, over the paper it sits on, rather than appearing a beat after the page. The one pointed at plays, on a
// canvas that's only there while it does.

const W = 384;
const H = 480;
/** The planet is composed for wide art, two thirds of the way across. Upright, it's drawn this much wider and cut to its middle. */
const ASIDE: Record<string, { by: number; at: number }> = { planet: { by: 1.5, at: 0.66 } };
export const cut = (pattern: string) => {
  const { by, at } = ASIDE[pattern] ?? { by: 1, at: 0.5 };
  return { by, left: by * at - 0.5 };
};

type Job = { essay: Essay; dark: boolean; colors: { bg: string; ink: string }; to: HTMLCanvasElement };
const jobs: Job[] = [];
let press: { canvas: HTMLCanvasElement; renderer: PatternRenderer } | null | undefined;
let frame = 0;

function pressed(job: Job) {
  if (press === null) return;
  const { by, left } = cut(job.essay.pattern);
  const options = { pattern: patternById(job.essay.pattern)!, seed: job.essay.seed, theme: job.dark ? 'dark' : 'light', colors: job.colors } as const;
  try {
    if (press) {
      if (press.canvas.width !== W * by) press.canvas.width = W * by;
      press.renderer.set(options);
    } else {
      const canvas = Object.assign(document.createElement('canvas'), { width: W * by, height: H });
      // At one to one, since off the page the canvas is measured by its own pixels.
      press = { canvas, renderer: createPatternRenderer(canvas, { ...options, motion: false, pointer: false, maxPixelRatio: 1 }) };
    }
  } catch {
    press = null; // No WebGL2: the plate stays blank paper.
    return;
  }
  press.renderer.renderAt();
  job.to.width = W;
  job.to.height = H;
  job.to.getContext('2d')!.drawImage(press.canvas, -left * W, 0);
  job.to.dataset.drawn = '';
}

function next() {
  const until = performance.now() + 8;
  do {
    const job = jobs.shift();
    if (job) pressed(job);
  } while (jobs.length && performance.now() < until);
  frame = jobs.length ? requestAnimationFrame(next) : 0;
}

const drop = (to: HTMLCanvasElement) => {
  const i = jobs.findIndex(j => j.to === to);
  if (i >= 0) jobs.splice(i, 1);
};

function ask(job: Job) {
  drop(job.to);
  jobs.push(job);
  frame ||= requestAnimationFrame(next);
}

export function EssayArt({ essay, dark, plays, className = '' }: { essay: Essay; dark: boolean; /** Moves while it's pointed at. */ plays?: boolean; className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const { bg, ink } = useInk(dark);

  useEffect(() => {
    const to = still.current!;
    const scroller = scrollParent(box.current);
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) ask({ essay, dark, colors: { bg, ink }, to });
      else {
        drop(to);
        delete to.dataset.drawn;
        to.width = to.height = 0;
      }
    }, { root: scroller instanceof Element ? scroller : document, rootMargin: '800px 0px' });
    near.observe(box.current!);
    return () => {
      near.disconnect();
      drop(to);
    };
  }, [essay, dark, bg, ink]);

  useEffect(() => {
    const at = box.current!;
    if (!plays || !matchMedia('(hover: hover)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let wait = 0;
    let stop: (() => void) | undefined;
    const enter = () => {
      // Not for one only passed over on the way to another.
      wait = window.setTimeout(() => {
        const pattern = patternById(essay.pattern)!;
        const canvas = document.createElement('canvas');
        const { by, left } = cut(essay.pattern);
        canvas.style.cssText = `position:absolute;top:0;left:${-left * 100}%;width:${by * 100}%;max-width:none;height:100%`;
        at.append(canvas);
        try {
          const r = createPatternRenderer(canvas, { pattern, seed: essay.seed, theme: dark ? 'dark' : 'light', colors: { bg, ink } });
          r.renderAt(pattern.stillAt); // It starts from the still it covers.
          stop = () => {
            r.dispose();
            canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
            canvas.remove();
          };
        } catch {
          canvas.remove();
        }
      }, 120);
    };
    const leave = () => {
      clearTimeout(wait);
      stop?.();
      stop = undefined;
    };
    at.addEventListener('pointerenter', enter);
    at.addEventListener('pointerleave', leave);
    return () => {
      leave();
      at.removeEventListener('pointerenter', enter);
      at.removeEventListener('pointerleave', leave);
    };
  }, [essay, dark, bg, ink, plays]);

  return (
    <span ref={box} aria-hidden="true" className={`relative block aspect-[4/5] overflow-hidden bg-background ${className}`}>
      <canvas ref={still} width={0} height={0} className="block size-full opacity-0 transition-opacity duration-300 ease-out data-drawn:opacity-100 motion-reduce:transition-none" />
    </span>
  );
}
