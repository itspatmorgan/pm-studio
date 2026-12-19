import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { FormatContext } from '@/systems/website/components/case-study';
import { usePhone, useReduced } from '@/systems/website/components/theme-hooks';
import { SQUARE, WIDE } from './chrome';
import type { Step } from './reels';
import { Item, Plate, type Action } from './grid';
import { Story } from './story';

// A live figure: scenes of the real product, one at a time, with a line and a step bar beside it. It plays while it's the
// thing on screen and cuts between scenes in the page's pixel squares. Reduced motion stays put until a step is pressed.

const STEP = 32;
const COVER = 300;
const UNCOVER = 460;

// Each scene fills the frame edge to edge, whatever stage it was drawn on, without its own captions and controls. The
// scenes' stylesheet is the site's and sits outside Tailwind's layers, so these have to insist.
const FILL = [
  '[&_.cs-scene]:m-0! [&_.cs-scene]:size-full! [&_.cs-scene]:max-w-none!',
  '[&_.cs-stage]:m-0! [&_.cs-stage]:size-full! [&_.cs-stage]:max-w-none! [&_.cs-stage]:rounded-none!',
  '[&_.cs-stage:not(.cs-frame)]:flex [&_.cs-stage:not(.cs-frame)]:items-center [&_.cs-stage:not(.cs-frame)]:justify-center [&_.cs-stage:not(.cs-frame)]:p-[5%]!',
  '[&_.cs-demo]:w-full [&_.cs-tour]:hidden!',
].join(' ');

/** Pixel squares that fill the frame in a scattered order, hold while the scene behind changes, then clear. */
function useCut() {
  const ref = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const cut = useCallback((swap: () => void) => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    cancelAnimationFrame(raf.current);
    if (!canvas || !ctx) return swap();
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    canvas.width = w;
    canvas.height = h;
    const cols = Math.ceil(w / STEP);
    const rows = Math.ceil(h / STEP);
    const order = Float32Array.from({ length: cols * rows }, () => Math.random());
    ctx.fillStyle = getComputedStyle(canvas).color;
    let start = 0;
    let swapped = false;
    const frame = (now: number) => {
      start ||= now;
      const t = now - start;
      const covering = t < COVER;
      if (!covering && !swapped) {
        swapped = true;
        swap();
      }
      const p = covering ? t / COVER : 1 - (t - COVER) / UNCOVER;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < order.length; i++) {
        const k = Math.max(0, Math.min(1, (p * 1.4 - order[i]) / 0.4));
        if (!k) continue;
        const size = k === 1 ? STEP + 1 : STEP * (5 / 7) * k;
        ctx.fillRect((i % cols) * STEP + (STEP - size) / 2, Math.floor(i / cols) * STEP + (STEP - size) / 2, size, size);
      }
      if (t < COVER + UNCOVER) raf.current = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    };
    raf.current = requestAnimationFrame(frame);
  }, []);
  return { ref, cut };
}

/** One scene, filling whatever holds it. */
export function Scene({ show: Show, product, square }: { show: ComponentType; product: string; square: boolean }) {
  return (
    <div inert className={`cs-page ${product} size-full ${FILL}`} style={{ padding: 0, maxWidth: 'none', margin: 0 }}>
      <FormatContext.Provider value={square ? SQUARE : WIDE}>
        <Show />
      </FormatContext.Provider>
    </div>
  );
}

export function Reel({ name, steps, product, href, first, action, children }: { name: string; steps: Step[]; product: string; href: string; first?: boolean; action?: Action; children: ReactNode }) {
  const phone = usePhone();
  const reduced = useReduced();
  const frame = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const { ref: cutRef, cut } = useCut();
  const clock = useRef(0);
  const { ms, Scene: Now } = steps[at];
  const running = playing && onScreen && !reduced;

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const go = useCallback(
    (next: number) => {
      clock.current = 0;
      cut(() => {
        clock.current = 0;
        setAt(next);
      });
    },
    [cut],
  );

  useEffect(() => {
    if (!running) return;
    let last = 0;
    let raf = 0;
    const tick = (now: number) => {
      clock.current += last ? Math.min(100, now - last) : 0;
      last = now;
      if (clock.current >= ms) return go((at + 1) % steps.length);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, at, ms, steps.length, go]);

  return (
    <Item
      first={first}
      action={action}
      name={name}
      figure={
        <Plate>
          <div ref={frame} className="relative aspect-square overflow-hidden [container-type:inline-size] md:aspect-[5/3]">
            <Scene key={at} show={Now} product={product} square={phone} />
            <canvas ref={cutRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full text-background" />
            <a href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-20" />
          </div>
        </Plate>
      }
      index={<Story label={name} lines={steps.map(s => s.say)} at={at} running={running} through={() => (reduced ? 1 : clock.current / ms)} onPick={go} playing={playing} onToggle={reduced ? undefined : () => setPlaying(p => !p)} />}
    >
      {children}
    </Item>
  );
}
