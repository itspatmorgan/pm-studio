import { createAsciiPass } from './ascii';
import { ART_HEIGHT, palettes, resolveSettings, type Frame, type Settings, type Pattern, type PatternContext, type PatternInstance, type Pointer, type Theme } from './core';
import { createTarget, deleteTarget, type GL, type Target } from './gl';

export type RenderMode = 'standard' | 'ascii';

export interface RendererOptions {
  pattern: Pattern;
  seed: number;
  theme: Theme;
  mode: RenderMode;
  /** Plays the pattern's motion. Off, or when the reader prefers reduced motion, the pattern holds its still. */
  motion: boolean;
  /** Highest device pixel ratio drawn at. Pixels past 2 cost a lot and show little. */
  maxPixelRatio: number;
  /** Frames per second to aim for. Patterns are designed to read well at 30. */
  fps: number;
  /** Follows the pointer over the canvas. */
  pointer: boolean;
  /** Scale, detail, weight, ink, speed and grain; any left out keep their designed value. */
  settings: Partial<Settings>;
  /** Paper and ink colors (hex) in place of the theme's, for a pattern set on another surface, such as a card. */
  colors?: { bg?: string; ink?: string };
  onStats?: (stats: RenderStats) => void;
}

export interface RenderStats {
  /** Frames drawn per second, averaged. */
  fps: number;
  /** Main thread time per frame, in milliseconds. */
  js: number;
  /** GPU time per frame in milliseconds, where the browser can measure it. */
  gpu: number | null;
  engine: string;
  /** Device pixels drawn. */
  width: number;
  height: number;
  playing: boolean;
}

const defaults: Omit<RendererOptions, 'pattern'> = { seed: 1, theme: 'dark', mode: 'standard', motion: true, maxPixelRatio: 2, fps: 60, pointer: true, settings: {} };

/**
 * Runs a pattern on a canvas: sizes it to the canvas's box, plays it only while it can be seen,
 * holds still for reduced motion, follows the pointer and measures what each frame costs.
 */
export function createPatternRenderer(canvas: HTMLCanvasElement, options: Partial<RendererOptions> & { pattern: Pattern }) {
  let opts: RendererOptions = { ...defaults, ...options };
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' }) as GL | null;
  if (!gl) throw new Error('WebGL2 is not available');
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  let instance: PatternInstance | null = null;
  let ascii: ReturnType<typeof createAsciiPass> | null = null;
  let scene: Target | null = null;
  let ctx: PatternContext | null = null;
  let time = 0, last = 0, raf = 0, visible = true, dirty = true, lost = false;
  const pointer: Pointer = { x: 0, y: 0, active: false };
  const stats: RenderStats = { fps: 0, js: 0, gpu: null, engine: 'WebGL2', width: 0, height: 0, playing: false };
  const queries: WebGLQuery[] = [];
  let frames = 0, statsSince = 0, jsTotal = 0;

  const playing = () => opts.motion && !reduced?.matches && visible && !document.hidden && !lost;

  function build() {
    teardown();
    const ratio = Math.min(devicePixelRatio || 1, opts.maxPixelRatio);
    const box = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round((box.width || canvas.width) * ratio)), h = Math.max(1, Math.round((box.height || canvas.height) * ratio));
    canvas.width = w;
    canvas.height = h;
    stats.width = w;
    stats.height = h;
    const scale = h / ART_HEIGHT;
    const native = opts.mode === 'ascii' && !!opts.pattern.nativeAscii;
    const passThrough = opts.mode === 'ascii' && !native;
    if (passThrough) scene = createTarget(gl!, w, h);
    ctx = {
      gl: gl!,
      seed: opts.seed,
      palette: { ...palettes[opts.theme], ...opts.colors },
      settings: resolveSettings(opts.settings),
      width: w / scale,
      height: ART_HEIGHT,
      scale,
      ascii: native,
      bindOutput: () => {
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, scene ? scene.framebuffer : null);
        gl!.viewport(0, 0, w, h);
      },
    };
    instance = opts.pattern.create(ctx);
    if (passThrough) ascii = createAsciiPass(ctx);
    dirty = true;
  }

  function teardown() {
    instance?.dispose();
    ascii?.dispose();
    if (scene) deleteTarget(gl!, scene);
    instance = null;
    ascii = null;
    scene = null;
  }

  function render(still: boolean) {
    if (!instance || !ctx) return;
    const started = performance.now();
    let query: WebGLQuery | null = null;
    if (timer && queries.length < 4) {
      query = gl!.createQuery()!;
      gl!.beginQuery(timer.TIME_ELAPSED_EXT, query);
    }
    const frame: Frame = { time: still ? opts.pattern.stillAt : time, pointer: opts.pointer ? pointer : { ...pointer, active: false }, still };
    instance.draw(frame);
    if (ascii && scene) ascii.draw(scene.texture, frame);
    if (query) {
      gl!.endQuery(timer!.TIME_ELAPSED_EXT);
      queries.push(query);
    }
    jsTotal += performance.now() - started;
    frames++;
    readQueries();
  }

  function readQueries() {
    while (queries.length && timer) {
      const q = queries[0];
      if (!gl!.getQueryParameter(q, gl!.QUERY_RESULT_AVAILABLE)) break;
      const disjoint = gl!.getParameter(timer.GPU_DISJOINT_EXT);
      const ns = gl!.getQueryParameter(q, gl!.QUERY_RESULT) as number;
      if (!disjoint) stats.gpu = stats.gpu == null ? ns / 1e6 : stats.gpu * 0.9 + (ns / 1e6) * 0.1;
      gl!.deleteQuery(q);
      queries.shift();
    }
  }

  function report(now: number) {
    if (now - statsSince < 500) return;
    const seconds = (now - statsSince) / 1000;
    stats.fps = frames / seconds;
    stats.js = frames ? jsTotal / frames : 0;
    stats.playing = playing();
    frames = 0;
    jsTotal = 0;
    statsSince = now;
    opts.onStats?.({ ...stats });
  }

  function tick(now: number) {
    raf = 0;
    if (lost) return;
    const interval = 1000 / opts.fps;
    if (playing()) {
      // Ask for the next frame first, and skip frames that come early, so a 120 Hz screen draws at the chosen rate.
      raf = requestAnimationFrame(tick);
      if (last && now - last < interval - 2) return;
      time += last ? (Math.min(now - last, 100) / 1000) * resolveSettings(opts.settings).speed : 0;
      last = now;
      render(false);
    } else {
      last = 0;
      if (dirty) render(!opts.motion || !!reduced?.matches);
    }
    dirty = false;
    report(now);
  }

  const wake = () => {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const resize = new ResizeObserver(() => {
    build();
    wake();
  });
  resize.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  seen.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  reduced?.addEventListener('change', wake);

  const toArt = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - box.left) / box.height) * ART_HEIGHT;
    pointer.y = ((e.clientY - box.top) / box.height) * ART_HEIGHT;
  };
  const move = (e: PointerEvent) => {
    toArt(e);
    pointer.active = true;
    if (!playing()) wake();
  };
  const leave = () => {
    pointer.active = false;
    if (!playing()) wake();
  };
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  const onRestored = () => {
    lost = false;
    build();
    wake();
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  build();
  wake();

  return {
    /** Changes options; a new pattern, seed, theme, mode or settings rebuilds it, keeping the clock. */
    set(next: Partial<RendererOptions>) {
      // Scale and detail change what a pattern builds; the rest are only uniforms and the clock.
      const was = resolveSettings(opts.settings), now = resolveSettings(next.settings ?? opts.settings);
      const reshaped = now.scale !== was.scale || now.detail !== was.detail;
      const recolored = 'colors' in next && JSON.stringify(next.colors ?? {}) !== JSON.stringify(opts.colors ?? {});
      const rebuild = reshaped || recolored || (['pattern', 'seed', 'theme', 'mode', 'maxPixelRatio'] as const).some((k) => k in next && next[k] !== opts[k]);
      const restart = (next.pattern && next.pattern !== opts.pattern) || (next.seed != null && next.seed !== opts.seed);
      opts = { ...opts, ...next };
      if (ctx) ctx.settings = now;
      if (rebuild) {
        if (restart) time = 0;
        build();
      }
      wake();
    },
    /** Starts the pattern's clock over. */
    restart() {
      time = 0;
      build();
      wake();
    },
    get stats() {
      return { ...stats, playing: playing() };
    },
    get time() {
      return time;
    },
    /** Draws one frame now, at the given time or at the pattern's still. */
    renderAt(at?: number) {
      if (at == null) render(true);
      else {
        time = at;
        render(false);
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      document.removeEventListener('visibilitychange', wake);
      reduced?.removeEventListener('change', wake);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      for (const q of queries) gl.deleteQuery(q);
      teardown();
    },
  };
}

export type PatternRenderer = ReturnType<typeof createPatternRenderer>;
