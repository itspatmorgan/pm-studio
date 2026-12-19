import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { agentHarnesses, Canvas, Doc, Flow, Inbox, StatusLabel } from '@/systems/website/components/design-studio';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { Plate } from './grid';
import styles from './wow.module.css';

// Everything in Design Studio, knolled: its real parts taken out and laid flat, square to each other, each with its name.
// The plate is twelve square units across with one gap throughout, and every part takes whole units, so all their edges
// line up. The prototype is the centerpiece, with what led to it around it. Screens lie on sheets, and the small parts, type,
// colors and controls, straight on the dots.

/** A crop of a real screen: `width` of it, from `x` and `y`, scaled to fill its sheet. It shows less of the screen rather
 *  than go under `min`, and more rather than go over `max`. */
function Sheet({ width, x = 0, y = 0, min = 0, max = 9, children }: { width: number; x?: number; y?: number; min?: number; max?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 0.5, width, height: width });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(() => {
      const scale = Math.min(max, Math.max(min, el.clientWidth / width));
      setSize({ scale, width: el.clientWidth / scale, height: el.clientHeight / scale });
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [width, min, max]);
  return (
    <div ref={ref} className={`${styles.sheetOfPaper} relative size-full overflow-hidden border border-foreground/20 bg-background`}>
      <div className="cs-page sc ds-landing absolute top-0 left-0 origin-top-left" style={{ width: size.width, height: size.height, maxWidth: 'none', margin: 0, padding: 0, transform: `scale(${size.scale})` }}>
        <div className="sc-os ss-os" style={{ display: 'block' }}>
          <div className="absolute" style={{ left: -x, top: -y, right: 0, bottom: 0 }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Small parts at their real size, with the product's own colors and nothing behind them. */
function Loose({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="cs-page sc ds-landing size-full" style={{ maxWidth: 'none', margin: 0, padding: 0 }}>
      <div className={`sc-os ss-os flex ${className}`} style={{ position: 'static', background: 'none', height: '100%' }}>
        {children}
      </div>
    </div>
  );
}

const inbox = (lofi: boolean, width: number) => (
  <div className={`ss-app ${lofi ? 'is-lofi' : ''}`} style={{ width, height: 900 }}>
    <Inbox />
  </div>
);

/** `at` is where a part lies on a wide plate, in units: column, columns, row, rows. `phone` is its columns of two and
 *  height. `loose` is how far out of place it starts: degrees, then pixels across and down. */
type Part = { name: string; at: [number, number, number, number]; phone: [number, number]; loose: [number, number, number]; show: ReactNode };

const parts: Part[] = [
  {
    name: 'Request',
    at: [1, 3, 1, 2],
    phone: [2, 104],
    loose: [-3, -10, 14],
    show: (
      <Sheet width={222} max={1}>
        <p className="flex h-full items-center px-4" style={{ fontSize: 14, lineHeight: '20px', textWrap: 'balance' }}>
          Sketch the inbox as a lo‑fi screen so we can settle the layout
        </p>
      </Sheet>
    ),
  },
  {
    name: 'Flow',
    at: [4, 7, 1, 2],
    phone: [2, 96],
    loose: [1.5, 14, 12],
    show: (
      <Sheet width={1080} x={-34} y={246}>
        <div style={{ position: 'absolute', width: 1012, height: 720 }}>
          <Flow />
        </div>
      </Sheet>
    ),
  },
  { name: 'Brief', at: [1, 3, 3, 4], phone: [1, 220], loose: [2, 12, 20], show: <Sheet width={330} y={14}><Doc /></Sheet> },
  { name: 'Wireframe', at: [1, 4, 7, 3], phone: [1, 220], loose: [-2.5, 10, 14], show: <Sheet width={660} min={0.42}>{inbox(true, 660)}</Sheet> },
  { name: 'Prototype', at: [4, 7, 3, 4], phone: [2, 236], loose: [-1.2, -14, 10], show: <Sheet width={780}>{inbox(false, 780)}</Sheet> },
  { name: 'Handoff canvas', at: [5, 5, 7, 3], phone: [2, 180], loose: [2, -12, 14], show: <Sheet width={607} x={20} y={132}><Canvas /></Sheet> },
  {
    name: 'Type',
    at: [11, 2, 1, 2],
    phone: [1, 104],
    loose: [7, 8, 18],
    show: (
      <Loose className="items-center">
        <span style={{ fontSize: 92, lineHeight: 1, fontWeight: 500, letterSpacing: '-.05em', marginLeft: -2 }}>Aa</span>
      </Loose>
    ),
  },
  {
    name: 'Color',
    at: [11, 2, 3, 2],
    phone: [1, 104],
    loose: [-6, 12, 14],
    show: (
      <Loose>
        <div className="grid size-full grid-cols-3 grid-rows-2 gap-2">
          {['--e-primary', '--e-accent', '--e-destructive', '--e-fg', '--e-weak', '--e-node-line'].map(c => (
            <i key={c} style={{ background: `var(${c})` }} />
          ))}
        </div>
      </Loose>
    ),
  },
  {
    name: 'Status',
    at: [11, 2, 5, 2],
    phone: [1, 120],
    loose: [5, 10, 16],
    show: (
      <Loose className="flex-col justify-between text-[13px]">
        {(['new', 'triaged', 'planned', 'resolved'] as const).map(v => (
          <StatusLabel key={v} value={v} />
        ))}
      </Loose>
    ),
  },
  {
    name: 'Components',
    at: [10, 3, 7, 2],
    phone: [1, 120],
    loose: [-4, 16, 12],
    show: (
      <Loose className="flex-col justify-between">
        <span className="ss-btn is-primary w-full justify-center">New feedback</span>
        <span className="ss-tabs w-full" style={{ height: 32 }}>
          {['All', 'New', 'Planned'].map((t, i) => (
            <span key={t} className={`flex-1 justify-center text-[13px] ${i ? '' : 'is-on'}`}>{t}</span>
          ))}
        </span>
        <span className="ss-input w-full" style={{ height: 32, background: 'var(--e-bg)' }}>Search feedback</span>
      </Loose>
    ),
  },
  {
    name: 'Your choice of agent',
    at: [10, 3, 9, 1],
    phone: [2, 64],
    loose: [5, -8, 18],
    show: (
      <div className="flex h-full items-center gap-6">
        {agentHarnesses.map(h => (
          <img key={h.title} src={h.logo} alt={h.title} className="size-8 invert dark:invert-0" />
        ))}
      </div>
    ),
  },
];

export function Knoll() {
  const ref = useRef<HTMLUListElement>(null);
  const reduced = useReduced();
  // Knolling is squaring things up, so the parts lie a little out of place until you reach them, then settle once. They
  // start square, so a canvas and anyone who's asked for less motion see the finished plate.
  const [state, setState] = useState<'square' | 'loose' | 'settling'>('square');
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || document.documentElement.dataset.previewSurface === 'embed') return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setState('loose');
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState('settling');
        seen.disconnect();
      },
      { rootMargin: '0px 0px -40% 0px' },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      setState('square');
    };
  }, [reduced]);
  return (
    <Plate dots marks>
      <div className="[container-type:inline-size]">
        <ul ref={ref} data-state={state} className={`${styles.knoll} grid grid-cols-2 gap-x-4 gap-y-6 p-4`}>
          {parts.map(({ name, at: [c, cs, r, rs], phone: [pc, ph], loose: [turn, x, y], show }, i) => (
            <li
              key={name}
              style={{ '--column': `${c} / span ${cs}`, '--row': `${r} / span ${rs}`, '--phone': `span ${pc}`, '--tall': `${ph}px`, '--turn': `${turn}deg`, '--x': `${x}px`, '--y': `${y}px`, '--after': `${i * 45}ms` } as CSSProperties}
            >
              <p className="mb-2 text-[12px] leading-4 text-muted-foreground">{name}</p>
              <div className={`${styles.part} min-h-0 flex-1`} inert>
                {show}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Plate>
  );
}
