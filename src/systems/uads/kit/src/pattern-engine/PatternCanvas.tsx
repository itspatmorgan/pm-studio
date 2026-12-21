import { useEffect, useRef, type Ref } from 'react';
import { patternById, type Settings, type Theme } from './index';
import { createPatternRenderer, type PatternRenderer, type RenderMode, type RenderStats } from './renderer';

export interface PatternCanvasProps {
  /** A pattern's id, as in `patterns`. */
  pattern: string;
  seed?: number;
  theme?: Theme;
  mode?: RenderMode;
  /** Plays the pattern's motion; off, it holds its still. Reduced motion always holds the still. */
  motion?: boolean;
  /** Follows the pointer. */
  pointer?: boolean;
  /** Scale, detail, weight, ink, speed and grain; any left out keep their designed value. */
  settings?: Partial<Settings>;
  /** Paper and ink colors (hex) in place of the theme's. */
  colors?: { bg?: string; ink?: string };
  /** Frames per second to aim for; 30 is plenty for a pattern behind content. */
  fps?: number;
  className?: string;
  /** Describes the art for people who can't see it. Leave empty for decoration. */
  label?: string;
  onStats?: (stats: RenderStats) => void;
  /** The running renderer, for tools that draw frames on demand (export, contact sheets). */
  renderer?: Ref<PatternRenderer | null>;
}

/** A pattern from the pattern engine, sized to its box. Give it a box with a size, such as an aspect ratio. */
export default function PatternCanvas({ pattern, seed = 1, theme = 'dark', mode = 'standard', motion = true, pointer = true, settings, colors, fps = 60, className, label, onStats, renderer }: PatternCanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const running = useRef<PatternRenderer | null>(null);
  const stats = useRef(onStats);
  stats.current = onStats;
  // Compared by value, so a settings object made fresh on each render doesn't rebuild the pattern.
  const settingsKey = JSON.stringify(settings ?? {});
  const colorsKey = JSON.stringify(colors ?? {});

  useEffect(() => {
    const found = patternById(pattern);
    if (!canvas.current || !found) return;
    let r: PatternRenderer;
    try {
      r = createPatternRenderer(canvas.current, { pattern: found, seed, theme, mode, motion, pointer, settings, colors, fps, onStats: (s) => stats.current?.(s) });
    } catch (error) {
      // Without WebGL2 the canvas stays empty and the box behind it shows; the page goes on.
      console.warn('Pattern engine:', error);
      return;
    }
    running.current = r;
    if (typeof renderer === 'function') renderer(r);
    else if (renderer) renderer.current = r;
    return () => {
      r.dispose();
      running.current = null;
      if (typeof renderer === 'function') renderer(null);
      else if (renderer) renderer.current = null;
    };
    // One renderer per canvas; changes below go through set(), which keeps the clock where it can.
  }, []);

  useEffect(() => {
    const found = patternById(pattern);
    if (found) running.current?.set({ pattern: found, seed, theme, mode, motion, pointer, fps, settings: JSON.parse(settingsKey), colors: JSON.parse(colorsKey) });
  }, [pattern, seed, theme, mode, motion, pointer, fps, settingsKey, colorsKey]);

  return <canvas ref={canvas} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ display: 'block', width: '100%', height: '100%' }} />;
}
