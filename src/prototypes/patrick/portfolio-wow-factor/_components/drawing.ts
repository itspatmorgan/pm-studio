import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { palettes } from '@/systems/website/components/pattern-engine';
import { drawFill } from './divide';
import { blanks, cells, type Cell } from './cells';
import { compose, cut, ids, random, type Rect, type Tree, type Want } from './subdivide';

// The drawing in motion. Every cell's size comes from one number, its weight, so to open a cell is only to make it heavier:
// every line in the drawing then slides to make room. A cell holds its own parts in the same way, so it divides as it opens.
// A cell too small for its picture shows the line pattern it's drawn with. Frames are written straight to the page.

export type Focus = { cell?: string; group?: string };
type Eased = { from: number; to: number; at: number; ms: number; now: number };
type Plan = { tree: Tree; inner: Record<string, Tree> };

const TEXT = 'text';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const eased = (v: number): Eased => ({ from: v, to: v, at: 0, ms: 1, now: v });
const aim = (e: Eased, to: number, ms: number, now: number) => {
  if (Math.abs(e.to - to) < 1e-4) return;
  Object.assign(e, { from: e.now, to, at: now, ms });
};
const step = (e: Eased, now: number) => {
  const t = clamp((now - e.at) / e.ms);
  e.now = e.from + (e.to - e.from) * ease(t);
  return t < 1 && e.from !== e.to;
};
const inset = (r: Rect, by: number): Rect => ({ x: r.x + by, y: r.y + by, w: Math.max(0, r.w - by * 2), h: Math.max(0, r.h - by * 2) });

const partWeight = (cell: Cell, o: number) => (id: string) => {
  if (id === TEXT) return o * cell.parts.reduce((n, p) => n + p.open, 0) * (cell.parts.length > 6 ? 0.3 : 0.38);
  const p = cell.parts.find(q => q.id === id)!;
  return p.rest + (p.open - p.rest) * o;
};

/** The weights that give what's in focus its share of the drawing. */
function weights(focus: Focus, narrow: boolean) {
  const base: Record<string, number> = Object.fromEntries([...cells.map(c => [c.id, c.weight]), ...blanks.map(b => [b.id, 0.22])]);
  const inFocus = (id: string) => id === focus.cell || (!!focus.group && cells.some(c => c.id === id && c.group === focus.group));
  const near = Object.keys(base).filter(inFocus).reduce((n, id) => n + base[id], 0);
  if (!near) return base;
  const far = Object.keys(base).filter(id => !inFocus(id)).reduce((n, id) => n + base[id], 0);
  const share = narrow ? 0.84 : focus.cell ? 0.74 : 0.8;
  const by = ((share / (1 - share)) * far) / near;
  for (const id in base) if (inFocus(id)) base[id] *= by;
  return base;
}

/** A composition for this seed and this window: first where each group goes, then each group's own cells, then each cell's parts. */
function plan(seed: number, r: Rect, strip: number, narrow: boolean): Plan {
  const rand = random(seed);
  const base = weights({}, narrow);
  const groupIds = [...new Set(cells.map(c => c.group))];
  const within = (g: string) => [...cells.filter(c => c.group === g).map(c => c.id), ...blanks.filter((b, i) => b.group === g && (!narrow || i % 2)).map(b => b.id)];
  const sum = (g: string) => within(g).reduce((n, id) => n + base[id], 0);
  const groupWants: Record<string, Want> = Object.fromEntries(groupIds.map(g => [g, { weight: sum(g), shape: g === 'work' ? 1.55 : 1.3, care: 0.6 }]));
  const start = (id: string, at: Rect) => (p: Record<string, Rect>) => (p[id] ? (Math.abs(p[id].x - at.x) / at.w + Math.abs(p[id].y - at.y) / at.h) * 60 : 0);
  let best: { tree: Tree; score: number } = { tree: '', score: Infinity };
  for (let i = 0; i < 10; i++) {
    const top = compose(groupWants, [{ r, weigh: sum }], rand, 60, p => start('me', r)(p) + ((p.work.y - r.y) / r.h) * 2);
    let score = top.score;
    const inside: Record<string, Tree> = {};
    cut(top.tree, r, sum, (g, at) => {
      const wants: Record<string, Want> = {};
      for (const id of within(g)) {
        const c = cells.find(x => x.id === id);
        wants[id] = c ? { weight: c.weight, shape: c.shape, care: c.care } : { weight: 0.22, shape: 1, care: 0.12 };
      }
      const found = compose(wants, [{ r: at, weigh: id => base[id] }], rand, 260, g === 'me' ? start('name', at) : undefined);
      score += found.score;
      inside[g] = found.tree;
    });
    const join = (t: Tree): Tree => (typeof t === 'string' ? inside[t] : { ...t, a: join(t.a), b: join(t.b) });
    if (score < best.score) best = { tree: join(top.tree), score };
  }
  // A cell's parts have to look right twice: in its place, and opened.
  const inner: Record<string, Tree> = {};
  const rest: Record<string, Rect> = {};
  cut(best.tree, r, id => base[id], (id, at) => void (rest[id] = at));
  for (const c of cells) {
    if (!c.info) {
      inner[c.id] = c.parts[0].id;
      continue;
    }
    let open = r;
    const w = weights({ cell: c.id }, narrow);
    cut(best.tree, r, id => w[id], (id, at) => id === c.id && (open = at));
    const body = (at: Rect) => ({ x: 0, y: 0, w: at.w, h: Math.max(1, at.h - strip) });
    const wants: Record<string, Want> = Object.fromEntries(c.parts.map(p => [p.id, { weight: p.open, shape: p.shape * 0.94, care: 1.6 }]));
    wants[TEXT] = { weight: 1, shape: narrow ? 2 : 1, care: 0.35, least: narrow ? [300, 190] : [270, 215] };
    const views = [{ r: body(open), weigh: partWeight(c, 1) }];
    if (c.parts.filter(p => p.rest).length > 1) views.push({ r: body(rest[c.id]), weigh: partWeight(c, 0) });
    inner[c.id] = compose(wants, views, rand, c.parts.length > 6 ? 1600 : 700).tree;
  }
  return { tree: best.tree, inner };
}

export function useDrawing({ focus, dark, still }: { focus: Focus; dark: boolean; still: boolean }) {
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    seed: 4,
    plan: null as Plan | null,
    narrow: false,
    /** How far the drawing has been divided: 0 is one sheet with his name on it. */
    divided: eased(still ? 1 : 0),
    weight: {} as Record<string, Eased>,
    open: {} as Record<string, Eased>,
    hover: null as string | null,
    raf: 0,
    redraw: false,
    started: false,
  });
  const latest = useRef({ focus, dark });

  const metrics = () => {
    const el = view.current!;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const narrow = w < 720 || w < h * 0.9;
    return { w, h, narrow, gap: narrow ? 5 : 8, strip: narrow ? 20 : 26, r: inset({ x: 0, y: 0, w, h }, narrow ? 8 : 14) };
  };

  /** Where every cell and part is, for these weights. `divided` sweeps each cut in from its edge, the outer ones first. */
  const lay = useCallback((weigh: (id: string) => number, open: (id: string) => number, divided: number, each: (cell: string, r: Rect, part?: string, at?: Rect) => void) => {
    const { plan: p } = state.current;
    if (!p) return;
    const { r, gap, strip } = metrics();
    const share = (f: number, node: { a: Tree; b: Tree }, depth: number) => {
      if (divided >= 1) return f;
      const k = ease(clamp(divided * 2.1 - depth * 0.18));
      const edge = ids(node.b).includes('name') ? 0 : 1;
      return edge + (f - edge) * k;
    };
    cut(
      p.tree,
      r,
      weigh,
      (id, at) => {
        const box = inset(at, gap / 2);
        each(id, box);
        const c = cells.find(x => x.id === id);
        if (!c) return;
        const o = open(id);
        const top = c.name ? strip : 0;
        cut(p.inner[id], { x: 0, y: top, w: box.w, h: Math.max(0, box.h - top) }, partWeight(c, o), (part, q) => each(id, box, part, q));
      },
      share,
    );
  }, []);

  const render = useCallback(
    (now: number) => {
      const s = state.current;
      const el = view.current;
      const ctx = canvas.current?.getContext('2d');
      s.raf = 0;
      if (!el || !ctx || !canvas.current || !s.plan) return;
      let moving = step(s.divided, now);
      for (const e of Object.values(s.weight)) moving = step(e, now) || moving;
      for (const e of Object.values(s.open)) moving = step(e, now) || moving;
      // On the move a picture is only stretched; once it stops it's drawn again at its size, sharp.
      el.toggleAttribute('data-moving', moving);
      const { w, h, strip, gap, narrow } = metrics();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.current.width !== Math.round(w * dpr) || canvas.current.height !== Math.round(h * dpr)) {
        canvas.current.width = Math.round(w * dpr);
        canvas.current.height = Math.round(h * dpr);
      }
      const { ink } = palettes[latest.current.dark ? 'dark' : 'light'];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;
      ctx.lineWidth = 1;
      const pattern = (fill: Parameters<typeof drawFill>[1], pitch: number, r: Rect) => {
        if (r.w < 2 || r.h < 2) return;
        ctx.globalAlpha = 0.5;
        drawFill(ctx, fill, pitch, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
        ctx.globalAlpha = 1;
      };
      const divided = s.divided.now > 0.985 && s.divided.to === 1;
      lay(
        id => Math.exp(s.weight[id].now),
        id => s.open[id].now,
        s.divided.now,
        (id, box, part, at) => {
          const blank = blanks.find(b => b.id === id);
          if (blank) return pattern(blank.fill, blank.pitch, box);
          const c = cells.find(x => x.id === id)!;
          const node = el.querySelector<HTMLElement>(`[data-cell="${id}"]`);
          if (!node) return;
          if (!part || !at) {
            node.style.transform = `translate(${box.x}px, ${box.y}px)`;
            node.style.width = `${box.w}px`;
            node.style.height = `${box.h}px`;
            const named = id === 'name' || (divided && box.w > (narrow ? 56 : 84) && box.h > strip + 4);
            node.toggleAttribute('data-named', named);
            return;
          }
          const o = s.open[id].now;
          const n = c.parts.filter(p => p.rest + (p.open - p.rest) * o > 0.02).length + (o > 0.02 ? 1 : 0);
          const q = n > 1 ? inset(at, Math.min(gap / 2 - 1, at.w / 2, at.h / 2)) : at;
          const kid = node.querySelector<HTMLElement>(`[data-part="${part}"]`);
          if (!kid) return;
          const seen = q.w > 1 && q.h > 1;
          kid.style.visibility = seen ? '' : 'hidden';
          if (seen) pattern(c.fill, 5, { x: box.x + q.x, y: box.y + q.y, w: q.w, h: q.h });
          if (!seen) return void kid.removeAttribute('data-shown');
          kid.style.transform = `translate(${q.x}px, ${q.y}px)`;
          kid.style.width = `${q.w}px`;
          kid.style.height = `${q.h}px`;
          const p = c.parts.find(x => x.id === part);
          // A part new to an opening cell is line pattern until the lines have stopped, and then its picture sweeps in.
          const settled = !p || !p.rest ? o > 0.985 && s.open[id].to === 1 : true;
          const head = p?.name && o > 0.5 ? (narrow ? 18 : 22) : 0;
          const [bw, bh] = [q.w - 2, q.h - 2 - head];
          const fit = p?.size ? Math.min(bw / p.size[0], bh / p.size[1]) : 1;
          // Too small, or left floating in a cell of quite another shape, a picture gives way to line.
          const held = !p?.size || (p.size[0] * p.size[1] * fit * fit) / (bw * bh) > (o > 0.5 || (p.keep && p.keep !== 'middle') ? 0.3 : 0.46);
          const big = q.w > (narrow ? 40 : 56) && q.h > (narrow ? 34 : 44) && held;
          kid.toggleAttribute('data-shown', (id === 'name' && s.divided.now < 0.985) || (divided && settled && big));
          const body = kid.querySelector<HTMLElement>('[data-body]');
          kid.style.setProperty('--head', `${head}px`);
          if (!body || !p) return;
          // A drawing that sizes itself looked at its cell before the lines moved. Once they stop, it's made to look again.
          if (p.fluid && !moving && body.dataset.drawn !== `${Math.round(bw)}x${Math.round(bh)}`) {
            body.dataset.drawn = `${Math.round(bw)}x${Math.round(bh)}`;
            body.dataset.w = String(bw + (Number(body.dataset.w) === bw ? 0.5 : 0));
            body.dataset.h = String(bh);
          }
          const size = p.size ?? (p.fluid ? [Number(body.dataset.w) || bw, Number(body.dataset.h) || bh] : null);
          if (!size) return;
          const cover = Math.max(bw / size[0], bh / size[1]);
          const z = p.fluid ? cover : p.keep === 'start' || p.keep === 'middle' ? fit : Math.min(cover, fit * 1.16);
          const x = p.keep === 'start' ? 0 : (bw - size[0] * z) / 2;
          const y = p.keep === 'bottom' ? bh - size[1] * z : (bh - size[1] * z) / 2;
          body.style.width = `${size[0]}px`;
          body.style.height = `${size[1]}px`;
          body.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
        },
      );
      // Folded back to one sheet: take a new composition and divide again.
      if (s.redraw && !moving) {
        s.redraw = false;
        s.seed += 1;
        s.plan = plan(s.seed, metrics().r, strip, narrow);
        target.current(true);
        aim(s.divided, 1, 1500, performance.now());
        moving = true;
      }
      if (moving) s.raf = requestAnimationFrame(render);
    },
    [lay],
  );

  const wake = useCallback(() => {
    if (!state.current.raf) state.current.raf = requestAnimationFrame(render);
  }, [render]);

  /** Sends every weight to where the focus and the pointer want it, and gives parts that draw themselves their size to come. */
  const target = useRef<(now?: boolean, ms?: number) => void>(() => {});
  useLayoutEffect(() => {
    latest.current = { focus, dark };
    target.current = (jump = false, ms = 950) => {
      const s = state.current;
      const el = view.current;
      if (!el || !s.plan) return;
      const now = performance.now();
      const want = weights(latest.current.focus, s.narrow);
      for (const id in want) {
        const near = id === s.hover && id !== latest.current.focus.cell;
        const to = Math.log(want[id] * (near ? (latest.current.focus.cell ? 2.6 : 1.45) : 1));
        s.weight[id] ??= eased(to);
        if (jump) s.weight[id] = eased(to);
        else aim(s.weight[id], to, ms, now);
      }
      for (const c of cells) {
        const to = c.id === latest.current.focus.cell ? 1 : 0;
        s.open[c.id] ??= eased(to);
        if (jump) s.open[c.id] = eased(to);
        else aim(s.open[c.id], to, ms, now);
      }
      lay(
        id => want[id],
        id => s.open[id].to,
        1,
        (id, _, part, at) => {
          if (!part || !at) return;
          const kid = el.querySelector<HTMLElement>(`[data-cell="${id}"] [data-part="${part}"]`);
          const p = cells.find(c => c.id === id)!.parts.find(x => x.id === part);
          const body = kid?.querySelector<HTMLElement>('[data-body]');
          if (!body || at.w < 50 || at.h < 50) return;
          if (part === TEXT) {
            body.style.width = `${at.w - 8}px`;
            body.style.height = `${at.h - 8}px`;
          } else if (p?.fluid) {
            body.dataset.w = String(Math.round(at.w));
            body.dataset.h = String(Math.round(at.h));
          }
        },
      );
      wake();
    };
  });

  useLayoutEffect(() => {
    const el = view.current;
    if (!el) return;
    const s = state.current;
    const fit = () => {
      const m = metrics();
      s.narrow = m.narrow;
      el.style.setProperty('--strip', `${m.strip}px`);
      s.plan = plan(s.seed, m.r, m.strip, m.narrow);
      target.current(true);
      if (!s.started && !still) aim(s.divided, 1, 1900, performance.now() + 500);
      s.started = true;
      cancelAnimationFrame(s.raf);
      render(performance.now());
    };
    let last = '';
    const watch = new ResizeObserver(() => {
      const size = `${el.clientWidth}x${el.clientHeight}`;
      if (size !== last && el.clientWidth) {
        last = size;
        fit();
      }
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [render, still]);

  useEffect(() => target.current(still), [focus.cell, focus.group, still]);
  useEffect(() => wake(), [dark, wake]);

  const redraw = useCallback(() => {
    const s = state.current;
    if (s.redraw) return;
    if (still) {
      s.seed += 1;
      const m = metrics();
      s.plan = plan(s.seed, m.r, m.strip, m.narrow);
      target.current(true);
      return;
    }
    s.redraw = true;
    aim(s.divided, 0, 900, performance.now());
    wake();
  }, [still, wake]);

  const hover = useCallback((id: string | null) => {
    if (state.current.hover === id || still) return;
    state.current.hover = id;
    target.current(false, 520);
  }, [still]);

  return { view, canvas, redraw, hover };
}
