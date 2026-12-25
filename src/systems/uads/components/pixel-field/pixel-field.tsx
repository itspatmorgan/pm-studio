import { choice, pick as picture } from '../button';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Caption, Press } from '../figure';
import { useInk } from '../ink';
import { useDark, useReduced, held as heldStill } from '../theme-hooks';
import { change, manners, tiles, type Colors, type Manner } from './manners';
import { DOTS, nameOf, partsOf, PATRICK, STUDIO, Turning, WIDE, withHeld, type Mark, type Part } from './parts';
import { PixelLetter } from './pixel-letter';

// Two logos from one rule, large, and beside them every way they're drawn. Each has four parts, so his turns into Design Studio's: one
// pixel moves over and another folds into the cursor. It goes through both, and every way, by itself until somebody picks,
// or types a letter of their own.

const marks = [PATRICK, STUDIO];
/** From one of a mark's places to the next, in its units. */
const PITCH = 7;

const BEAT = 2800;
const TURN = 620;
const AFTER = 90;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Moment = { from: Manner; to: Manner; /** Since it began to turn. */ since: number; clock: number; lean: { x: number; y: number; on: number }; tall: number; /** The mark that's up, and the one it takes turns with when there are many. */ parts: readonly (Part & { part: number })[]; others: readonly (Part & { part: number })[]; whole: readonly Part[] };

/** The mark at one moment, filling a square. */
function paint(canvas: HTMLCanvasElement, colors: Colors, m: Moment, images: HTMLImageElement[]) {
  const ctx = canvas.getContext('2d');
  const size = canvas.offsetWidth;
  if (!ctx || !size) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(size * dpr)) canvas.width = canvas.height = Math.round(size * dpr);
  const whole = ease(clamp(m.since / (TURN + AFTER * 3)));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  const sand = (m.from.stock ? 1 - whole : 0) + (m.to.stock ? whole : 0);
  if (sand > 0) {
    ctx.globalAlpha = sand;
    ctx.fillStyle = colors.stock;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 1;
  }
  // Going from one to many is only standing further back.
  const count = Math.exp(mix(Math.log(m.from.count ?? 1), Math.log(m.to.count ?? 1), whole));
  const cell = size / count;
  const unit = cell / mix(m.tall, 28, clamp(count - 1));
  const swell = m.clock ? mix(m.from.swell ?? 0, m.to.swell ?? 0, whole) : 0;
  const reach = Math.ceil(count / 2 - 0.5 + 0.001);
  // An even number has no middle one, so the rest slide half a place over as they come in.
  const shift = clamp(count - 1) * (Math.max(m.from.count ?? 1, m.to.count ?? 1) % 2 ? 0 : 0.5);
  for (let row = -reach - 1; row <= reach; row++)
    for (let col = -reach - 1; col <= reach; col++) {
      const cx = size / 2 + (col + shift) * cell;
      const cy = size / 2 + (row + shift) * cell;
      if (cx < -cell / 2 || cy < -cell / 2 || cx > size + cell / 2 || cy > size + cell / 2) continue;
      ((row + col) % 2 ? m.others : m.parts).forEach(({ col: across, row: down, shape, part: i }) => {
        const [px, py] = [across * PITCH, down * PITCH];
        const t = clamp((m.since - i * AFTER) / TURN);
        let x = cx + px * unit;
        let y = cy + py * unit;
        // Away from the pointer, the nearest the furthest.
        const [dx, dy] = [x / size - 0.5 - m.lean.x / 2, y / size - 0.5 - m.lean.y / 2];
        const near = m.lean.on * Math.exp(-(dx * dx + dy * dy) / 0.05);
        const far = Math.hypot(dx, dy) || 1;
        x += (dx / far) * near * size * 0.035;
        y += (dy / far) * near * size * 0.035;
        const wave = 1 - swell * (0.5 + 0.5 * Math.sin(m.clock / 620 - (x + y) / (size / 7)));
        const s = WIDE * unit * wave * (1 + near * 0.12);
        if (s < 0.4) return;
        ctx.save();
        ctx.translate(x - s / 2, y - s / 2);
        change(ctx, m.from, m.to, t, i, s, colors, { lean: { x: m.lean.x * m.lean.on, y: m.lean.y * m.lean.on }, tiles: images, shape, whole: m.whole });
        ctx.restore();
      });
    }
}

const numbered = (mark: Mark) => partsOf(mark).map((p, part) => ({ ...p, part }));
const otherOf = (mark: Mark) => (mark === PATRICK ? STUDIO : PATRICK);
const held = (manner: Manner, tall: number, mark: Mark): Moment => ({ from: manner, to: manner, since: 1e6, clock: 0, lean: { x: 0, y: 0, on: 0 }, tall, parts: numbered(mark), others: numbered(otherOf(mark)), whole: partsOf(mark) });

function useColors(dark: boolean): Colors {
  const { ink, stock, bg } = useInk(dark);
  return { ink: dark ? '#f4eee4' : '#1b1510', line: ink, stock, onStock: '#1b1510', paper: bg };
}

/** One way to draw it, small and still. */
function Still({ manner, mark, dark }: { manner: Manner; mark: Mark; dark: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const colors = useColors(dark);
  const { ink, line, stock, onStock, paper } = colors;
  useEffect(() => {
    const el = canvas.current!;
    let live = true;
    const draw = () => live && paint(el, { ink, line, stock, onStock, paper }, held(manner, 34, mark), images);
    const images = tiles(draw);
    const size = new ResizeObserver(draw);
    size.observe(el);
    draw();
    return () => {
      live = false;
      size.disconnect();
    };
  }, [manner, mark, ink, line, stock, onStock, paper]);
  return <canvas ref={canvas} aria-hidden="true" className="block size-full" />;
}

function Stage({ manner, mark, moving, colors, onNext }: { manner: Manner; mark: Mark; moving: boolean; colors: Colors; onNext: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef({ from: manner, to: manner, at: -1e6 });
  const lean = useRef({ x: 0, y: 0, on: 0, tx: 0, ty: 0, over: false });
  const clock = useRef(0);
  const [up] = useState(() => new Turning(mark));
  const [other] = useState(() => new Turning(otherOf(mark)));
  const { ink, line, stock, onStock, paper } = colors;
  useEffect(() => {
    if (turn.current.to !== manner) turn.current = { from: turn.current.to, to: manner, at: performance.now() };
  }, [manner]);
  useEffect(() => {
    const el = canvas.current!;
    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      const { from, to, at } = turn.current;
      const { x, y, on } = lean.current;
      const when = moving ? now : undefined;
      up.turn(mark, when);
      other.turn(otherOf(mark), when);
      paint(el, { ink, line, stock, onStock, paper }, { from, to, since: moving ? now - at : 1e6, clock: clock.current, lean: { x, y, on }, tall: 30, parts: up.parts(now), others: other.parts(now), whole: partsOf(mark) }, images);
    };
    const images = tiles(() => !moving && draw(performance.now()));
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
  }, [manner, mark, up, other, moving, ink, line, stock, onStock, paper]);
  return (
    <button
      type="button"
      aria-label={`${nameOf(mark)}’s mark, ${manner.name.toLowerCase()}. Turn it into ${nameOf(otherOf(mark))}’s`}
      className="block size-full cursor-pointer touch-pan-y"
      onClick={onNext}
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

export function PixelField({ opens }: { /** The way into the workbench, in its corner, given the mark that's up. */ opens?: (mark: Mark) => ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const colors = useColors(dark);
  // Each way is shown in one mark and then the other, so a step is one or the other turning.
  const [step, setStep] = useState(0);
  const at = Math.floor(step / 2) % manners.length;
  // His, Design Studio's, and in the next way Design Studio's and then his, so only one thing changes at a time.
  const which = [0, 1, 1, 0][step % 4];
  // Or the letter somebody's typed, until they pick one of the two again.
  const [own, setOwn] = useState<Mark | null>(null);
  const mark = own ?? marks[which];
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
    const t = window.setInterval(() => setStep(n => (n + 1) % (manners.length * 2)), BEAT);
    return () => window.clearInterval(t);
  }, [moving, goes]);
  const pick = (way: number, whose: number, theirs: Mark | null = null) => {
    setGoes(false);
    setOwn(theirs);
    setStep(way * 2 + (way % 2 ? 1 - whose : whose));
  };
  // His letter and Design Studio's are their marks. Any other is given the cursor, as Design Studio's was.
  const type = (text: string) => {
    const letter = text.toLowerCase().split('').findLast(l => Object.hasOwn(DOTS, l));
    if (!letter) return setOwn(null);
    const whose = marks.findIndex(m => m.letter === letter);
    pick(at, whose < 0 ? which : whose, whose < 0 ? withHeld(letter, 'cursor') : null);
  };
  return (
    <figure ref={root}>
      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:grid-rows-4 md:gap-3">
        <div className="relative col-span-4 row-span-4 aspect-square overflow-hidden border border-(--line)">
          <Stage manner={manners[at]} moving={moving} colors={colors} mark={mark} onNext={() => pick(at, own ? 0 : 1 - which)} />
          {opens?.(mark)}
        </div>
        {manners.map((m, i) => (
          <button
            key={m.id}
            type="button"
            aria-label={`Draw it: ${m.name.toLowerCase()}`}
            aria-pressed={i === at}
            onClick={() => pick(i, which, own)}
            className={`${picture} aspect-square`}
          >
            <Still manner={m} mark={mark} dark={dark} />
          </button>
        ))}
      </div>
      <Caption
        controls={
          <>
            <span role="group" aria-label="Mark" className="flex border border-(--line)">
              {marks.map((m, i) => (
                <button key={m.letter} type="button" aria-pressed={!own && i === which} onClick={() => pick(at, i)} className={`${choice} cursor-pointer border-r px-2.5 sm:px-3`}>
                  <PixelLetter mark={m} rows={3} className="h-6 max-sm:hidden" />{nameOf(m)}
                </button>
              ))}
              <label className={`${choice} cursor-text px-2.5 sm:px-3 ${own ? 'bg-(--stock) text-(--on-stock)! hover:text-(--on-stock)' : ''}`}>
                Your letter
                <input
                  value={own?.letter.toUpperCase() ?? ''}
                  placeholder="A"
                  autoComplete="off"
                  spellCheck={false}
                  onFocus={e => e.target.select()}
                  onChange={e => type(e.target.value)}
                  className="w-5 border-b border-current bg-transparent text-center text-[16px] uppercase outline-none placeholder:text-muted-foreground/60"
                />
              </label>
            </span>
            {!reduced && <Press onClick={() => { setOwn(null); setGoes(!goes); }} className="w-20 px-0">{goes ? 'Pause' : 'Play'}</Press>}
          </>
        }
      >
        {manners[at].name}
      </Caption>
    </figure>
  );
}
