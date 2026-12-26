import { useEffect, useRef, useState, type ReactNode } from 'react';
import { pick as picture } from '../button';
import { Caption, Press } from '../figure';
import { useInk } from '../ink';
import { useDark, useReduced, held as heldStill } from '../theme-hooks';
import { change, manners, pictures, type Colors, type Manner, type Pictures } from './manners';
import { nameOf, partsOf, PATRICK, STUDIO, Turning, WIDE, type Mark, type Part } from './parts';

// Two logos and four things they're made of, laid out as pairs, with one of them large. One thing changes at a time: a mark turns into
// the other, or what it's made of changes under it. It goes through them all by itself until somebody picks.

const marks = [PATRICK, STUDIO];
/** What the pairs are made of. Ink is on sand, so the logo as it's most used leads. */
const rows = [
  { id: 'ink', says: 'in ink', sand: true },
  { id: 'tile', says: 'in tile from Rua dos Azulejos', sand: false },
  { id: 'contours', says: 'in contours from Pattern Engine', sand: false },
  { id: 'relief', says: 'in relief', sand: false },
].map(row => ({ ...row, manner: manners.find(m => m.id === row.id)! }));
type Row = (typeof rows)[number];
/** Down the rows and across each, turning back at the end of every one, so a step only ever changes one thing. */
const plates = rows.flatMap((row, i) => (i % 2 ? [STUDIO, PATRICK] : [PATRICK, STUDIO]).map(mark => ({ row, mark })));
const plateOf = (row: Row, mark: Mark) => plates.findIndex(p => p.row === row && p.mark === mark);

/** From one of a mark's places to the next, in its units. */
const PITCH = 7;
const BEAT = 3400;
const TURN = 620;
const AFTER = 90;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Moment = { from: Manner; to: Manner; /** Since it began to turn. */ since: number; /** How much of the sheet is sand. */ sand: number; clock: number; lean: { x: number; y: number; on: number }; parts: readonly (Part & { part: number })[]; /** The space around it, in its units. */ room: number };

/** The mark at one moment, filling a square. */
function paint(canvas: HTMLCanvasElement, colors: Colors, m: Moment, images: Pictures) {
  const ctx = canvas.getContext('2d');
  const size = canvas.offsetWidth;
  if (!ctx || !size) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(size * dpr)) canvas.width = canvas.height = Math.round(size * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  if (m.sand > 0) {
    ctx.globalAlpha = m.sand;
    ctx.fillStyle = colors.stock;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 1;
  }
  // A mark of two rows is drawn a little larger than one of three, so the two weigh the same.
  const down = m.parts.map(p => p.row);
  const unit = size / ((Math.max(...down) - Math.min(...down)) * 4.5 + WIDE + m.room);
  // Ink on sand is black by night too.
  const drawn = m.sand > 0.5 ? { ...colors, ink: INK } : colors;
  for (const { col, row, shape, skin, part: i } of m.parts) {
    let x = size / 2 + col * PITCH * unit;
    let y = size / 2 + row * PITCH * unit;
    const from = { x: x - size / 2, y: y - size / 2 };
    // Away from the pointer, the nearest the furthest.
    const [dx, dy] = [x / size - 0.5 - m.lean.x / 2, y / size - 0.5 - m.lean.y / 2];
    const near = m.lean.on * Math.exp(-(dx * dx + dy * dy) / 0.05);
    const far = Math.hypot(dx, dy) || 1;
    x += (dx / far) * near * size * 0.03;
    y += (dy / far) * near * size * 0.03;
    const s = WIDE * unit;
    ctx.save();
    ctx.translate(x - s / 2, y - s / 2);
    change(ctx, m.from, m.to, clamp((m.since - i * AFTER) / TURN), skin, s, drawn, { lean: { x: m.lean.x * m.lean.on, y: m.lean.y * m.lean.on }, clock: m.clock, from, pictures: images, shape });
    ctx.restore();
  }
}

const INK = '#1b1510';
function useColors(dark: boolean): Colors {
  const { ink, stock, bg } = useInk(dark);
  return { ink: dark ? '#f4eee4' : INK, onInk: dark ? '#4a3726' : stock, line: ink, stock, paper: bg };
}

/** One of the eight, small and still. */
function Still({ row, mark, dark }: { row: Row; mark: Mark; dark: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { ink, onInk, line, stock, paper } = useColors(dark);
  useEffect(() => {
    const el = canvas.current!;
    let live = true;
    const parts = partsOf(mark).map((p, part) => ({ ...p, part }));
    const draw = () => live && paint(el, { ink, onInk, line, stock, paper }, { from: row.manner, to: row.manner, since: 1e6, sand: row.sand ? 1 : 0, clock: 0, lean: { x: 0, y: 0, on: 0 }, parts, room: 12 }, images);
    const images = pictures(draw);
    const size = new ResizeObserver(draw);
    size.observe(el);
    draw();
    return () => {
      live = false;
      size.disconnect();
    };
  }, [row, mark, ink, onInk, line, stock, paper]);
  return <canvas ref={canvas} aria-hidden="true" className="block size-full" />;
}

function Stage({ row, mark, moving, dark, onTurn }: { row: Row; mark: Mark; moving: boolean; dark: boolean; onTurn: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef({ from: row, to: row, at: -1e6 });
  const lean = useRef({ x: 0, y: 0, on: 0, tx: 0, ty: 0, over: false });
  const clock = useRef(0);
  const [turning] = useState(() => new Turning(mark));
  const { ink, onInk, line, stock, paper } = useColors(dark);
  useEffect(() => {
    if (turn.current.to !== row) turn.current = { from: turn.current.to, to: row, at: performance.now() };
  }, [row]);
  useEffect(() => {
    const el = canvas.current!;
    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      const { from, to, at } = turn.current;
      const { x, y, on } = lean.current;
      turning.turn(mark, moving ? now : undefined);
      const since = moving ? now - at : 1e6;
      const along = ease(clamp(since / (TURN + AFTER * 3)));
      const sand = (from.sand ? 1 - along : 0) + (to.sand ? along : 0);
      paint(el, { ink, onInk, line, stock, paper }, { from: from.manner, to: to.manner, since, sand, clock: clock.current, lean: { x, y, on }, parts: turning.parts(now), room: 14 }, images);
    };
    const images = pictures(() => !moving && draw(performance.now()));
    const frame = (now: number) => {
      const dt = last ? Math.min(50, now - last) : 0;
      last = now;
      clock.current += dt;
      const l = lean.current;
      const k = 1 - Math.exp(-dt / 110);
      l.x += (l.tx - l.x) * k;
      l.y += (l.ty - l.y) * k;
      l.on += ((l.over ? 1 : 0) - l.on) * k;
      draw(now);
      raf = requestAnimationFrame(frame);
    };
    if (moving) raf = requestAnimationFrame(frame);
    else draw(performance.now());
    const size = new ResizeObserver(() => draw(performance.now()));
    size.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
    };
  }, [row, mark, turning, moving, ink, onInk, line, stock, paper]);
  return (
    <button
      type="button"
      aria-label={`${nameOf(mark)}’s logo, ${row.says}. Turn it into ${nameOf(mark === PATRICK ? STUDIO : PATRICK)}’s`}
      className="block size-full cursor-pointer touch-pan-y"
      onClick={onTurn}
      onPointerMove={e => {
        if (e.pointerType !== 'mouse') return;
        const box = e.currentTarget.getBoundingClientRect();
        Object.assign(lean.current, { tx: ((e.clientX - box.left) / box.width) * 2 - 1, ty: ((e.clientY - box.top) / box.height) * 2 - 1, over: true });
      }}
      onPointerLeave={() => void (lean.current.over = false)}
    >
      <canvas ref={canvas} aria-hidden="true" className="block size-full" />
    </button>
  );
}

export function PixelField({ opens }: { /** The way into the workbench, in its corner, given the mark that's up and what it's made of. */ opens?: (mark: Mark, made: string) => ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [at, setAt] = useState(0);
  const { row, mark } = plates[at];
  const [seen, setSeen] = useState(false);
  // It stops for good once somebody has picked one, and for as long as it's asked to.
  const [goes, setGoes] = useState(true);
  useEffect(() => {
    const el = root.current;
    if (!el || heldStill()) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.15 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const moving = seen && !reduced;
  useEffect(() => {
    if (!moving || !goes) return;
    const t = window.setInterval(() => setAt(n => (n + 1) % plates.length), BEAT);
    return () => window.clearInterval(t);
  }, [moving, goes]);
  const pick = (which: Row, whose: Mark) => {
    setGoes(false);
    setAt(plateOf(which, whose));
  };
  return (
    <figure ref={root}>
      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:grid-rows-4 md:gap-3">
        <div className="relative col-span-4 row-span-4 aspect-square overflow-hidden border border-(--line)">
          <Stage row={row} mark={mark} moving={moving} dark={dark} onTurn={() => pick(row, mark === PATRICK ? STUDIO : PATRICK)} />
          {opens?.(mark, row.id)}
        </div>
        {rows.flatMap(r =>
          marks.map(m => (
            <button key={r.id + m.letter} type="button" aria-label={`${nameOf(m)}, ${r.says}`} aria-pressed={r === row && m === mark} onClick={() => pick(r, m)} className={`${picture} aspect-square`}>
              <Still row={r} mark={m} dark={dark} />
            </button>
          )),
        )}
      </div>
      <Caption controls={!reduced && <Press onClick={() => setGoes(!goes)} className="w-20 px-0">{goes ? 'Pause' : 'Play'}</Press>}>
        {nameOf(mark)}, {row.says}
      </Caption>
    </figure>
  );
}
