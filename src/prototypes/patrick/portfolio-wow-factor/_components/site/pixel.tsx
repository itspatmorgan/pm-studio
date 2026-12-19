import { useEffect, useRef, useState } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { serif } from '../book';
import { caption } from '../grid';
import { dotsOf, letterOf } from '../stage/scenes';
import wow from '../wow.module.css';

// The mark, laid out as Pattern Engine is: the drawing, large, and beside it what it's made from. Here that's the six dots of a braille
// cell. It spells his name until somebody presses a dot or types a word of their own, and then it's theirs.

const PADS = ['1', '4', '2', '5', '3', '6'];
const PLACE = ['row-start-5 col-start-1', 'row-start-5 col-start-2', 'row-start-6 col-start-1', 'row-start-6 col-start-2', 'row-start-7 col-start-1', 'row-start-7 col-start-2'];
const WIDE = ['sm:row-start-1 sm:col-start-5', 'sm:row-start-1 sm:col-start-6', 'sm:row-start-2 sm:col-start-5', 'sm:row-start-2 sm:col-start-6', 'sm:row-start-3 sm:col-start-5', 'sm:row-start-3 sm:col-start-6'];
const BEAT = 1500;
const TURN = 420;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** The same letter over and over, its raised dots swelling and the flat ones barely there. A new letter spreads out from the middle. */
function Field({ dots, repeat, swell, moving }: { dots: string; repeat: number; swell: number; moving: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef({ from: dots, to: dots, at: -1e6 });
  const clock = useRef(0);
  useEffect(() => {
    if (turn.current.to === dots) return;
    turn.current = { from: turn.current.to, to: dots, at: performance.now() };
  }, [dots]);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      const size = el.offsetWidth;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (el.width !== Math.round(size * dpr)) el.width = el.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = getComputedStyle(el).color;
      // A pixel is 5 units wide on a pitch of 7, as the mark is drawn. `repeat` is how many go down; as many go across as fit whole.
      const unit = size / (24 * repeat);
      const cols = Math.floor((24 * repeat) / 17);
      const { from, to, at } = turn.current;
      for (let r = 0; r < repeat; r++) {
        for (let c = 0; c < cols; c++) {
          const mx = ((c + 0.5) * size) / cols;
          const my = ((r + 0.5) * size) / repeat;
          const k = moving ? ease(clamp((now - at - (Math.hypot(mx - size / 2, my - size / 2) / size) * 620) / TURN)) : 1;
          for (let n = 1; n <= 6; n++) {
            const x = mx + (n > 3 ? 3.5 : -3.5) * unit;
            const y = my + (((n - 1) % 3) - 1) * 7 * unit;
            const on = (from.includes(`${n}`) ? 1 - k : 0) + (to.includes(`${n}`) ? k : 0);
            const wave = 1 - swell * 0.6 * (0.5 + 0.5 * Math.sin(clock.current / 620 - (x + y) / (size / 7)));
            const s = unit * 5 * (0.14 + (wave - 0.14) * on);
            ctx.globalAlpha = 0.3 + 0.7 * on;
            ctx.beginPath();
            ctx.roundRect(x - s / 2, y - s / 2, s, s, s * 0.12);
            ctx.fill();
          }
        }
      }
    };
    const frame = (now: number) => {
      clock.current += last ? Math.min(50, now - last) : 0;
      last = now;
      draw(now);
      raf = requestAnimationFrame(frame);
    };
    if (moving) raf = requestAnimationFrame(frame);
    else draw(performance.now());
    const again = () => draw(performance.now());
    const size = new ResizeObserver(again);
    size.observe(el);
    const theme = new MutationObserver(again);
    const themed = el.closest('[data-color-mode]');
    if (themed) theme.observe(themed, { attributes: true });
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      theme.disconnect();
    };
  }, [dots, repeat, swell, moving]);
  return <canvas ref={canvas} aria-hidden="true" className="block size-full" />;
}

function Range({ name, value, min, max, step = 0.02, onChange }: { name: string; step?: number; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3">
      <span>{name}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className={`${wow.range} w-20 sm:w-28`} />
    </label>
  );
}

export function Pixel() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [word, setWord] = useState('Patrick');
  const [at, setAt] = useState(0);
  // Dots somebody pressed, which stand in place of the word.
  const [own, setOwn] = useState<string | null>(null);
  const [repeat, setRepeat] = useState(3);
  const [swell, setSwell] = useState(0.6);
  const [seen, setSeen] = useState(false);
  const [paused, setPaused] = useState(false);
  const moving = seen && !reduced && !paused;
  useEffect(() => {
    const el = root.current;
    if (!el || document.documentElement.dataset.previewSurface === 'embed') return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.15 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!moving || own !== null || word.length < 2) return;
    const t = window.setInterval(() => setAt(i => (i + 1) % word.length), BEAT);
    return () => window.clearInterval(t);
  }, [moving, own, word]);
  const dots = own ?? dotsOf((word[at] ?? '').toLowerCase());
  const letter = letterOf(dots);
  return (
    <div ref={root}>
      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:grid-rows-4 md:gap-3">
        <div role="img" aria-label={letter ? `The letter ${letter.toUpperCase()} in braille, repeated` : 'Braille dots, repeated'} className="relative col-span-4 row-span-4 aspect-square overflow-hidden border border-foreground/20">
          <Field dots={dots} repeat={repeat} swell={swell} moving={moving} />
        </div>
        {PADS.map((d, i) => {
          const on = dots.includes(d);
          return (
            <button
              key={d}
              type="button"
              aria-label={`Dot ${d}`}
              aria-pressed={on}
              onClick={() => {
                const next = [...(on ? dots.replace(d, '') : dots + d)].sort().join('');
                setOwn(next);
                setWord(letterOf(next)?.toUpperCase() ?? '');
                setAt(0);
              }}
              className={`${PLACE[i]} ${WIDE[i]} group grid aspect-square cursor-pointer place-items-center border border-foreground/20 transition-colors hover:border-(--pen)`}
            >
              <i className={`size-[46%] rounded-[12%] bg-foreground transition-[scale,opacity] duration-300 ${on ? '' : 'scale-[0.14] opacity-40 group-hover:opacity-100'}`} />
            </button>
          );
        })}
        <label className="col-span-2 col-start-3 row-span-3 row-start-5 grid cursor-text place-items-center border border-foreground/20 transition-colors focus-within:border-(--pen) hover:border-(--pen) sm:col-start-5 sm:row-span-1 sm:row-start-4">
          <input
            aria-label="Write a word in braille"
            value={word}
            placeholder="Type"
            maxLength={10}
            spellCheck={false}
            autoComplete="off"
            onChange={e => {
              setWord(e.target.value.replace(/[^a-z]/gi, ''));
              setOwn(null);
              setAt(0);
            }}
            className={`${serif} w-full bg-transparent text-center text-[1.75rem] leading-none outline-none placeholder:text-muted-foreground/50`}
          />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-[14px]">
        <p className={caption}>{dots ? `${letter ? letter.toUpperCase() : 'No letter'}, ${dots.length > 1 ? 'dots' : 'dot'} ${[...dots].join(' ')}` : ' '}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Range name="Repeat" value={repeat} min={1} max={9} step={1} onChange={setRepeat} />
          <Range name="Swell" value={swell} min={0} max={1} onChange={setSwell} />
          {!reduced && <button type="button" onClick={() => setPaused(!paused)} className="w-20 cursor-pointer border border-foreground/25 py-2 transition-colors hover:border-foreground">{paused ? 'Play' : 'Pause'}</button>}
        </div>
      </div>
    </div>
  );
}
