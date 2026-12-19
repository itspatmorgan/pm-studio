import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { agentHarnesses, Canvas, Doc, Flow, Inbox, PriorityIcon, StatusLabel } from '@/systems/website/components/design-studio';
import { Plate } from './grid';
import styles from './wow.module.css';

// Everything in Design Studio, knolled: its real parts taken out and laid flat, square to each other, each with its name.
// The plate is twelve square units across with one gap throughout, and every part takes whole units, so all their edges
// line up. Paper parts are close crops of real screens. The small ones, colors and buttons, lie straight on the dots.

/** A close crop of a real screen: `width` of it, from `x` and `y`, scaled to fill its sheet. */
function Sheet({ width, x = 0, y = 0, children }: { width: number; x?: number; y?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 0.5, height: width });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(() => {
      const scale = el.clientWidth / width;
      setSize({ scale, height: el.clientHeight / scale });
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [width]);
  return (
    <div ref={ref} className={`${styles.sheetOfPaper} relative size-full overflow-hidden border border-foreground/20 bg-background`}>
      <div className="cs-page sc ds-landing absolute top-0 left-0 origin-top-left" style={{ width, height: size.height, maxWidth: 'none', margin: 0, padding: 0, transform: `scale(${size.scale})` }}>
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

/** `at` is where a part lies on a wide plate, in units: column, columns, row, rows. `phone` is its columns of two and height. */
type Part = { name: string; at: [number, number, number, number]; phone: [number, number]; show: ReactNode };

const parts: Part[] = [
  {
    name: 'Request',
    at: [1, 3, 1, 2],
    phone: [2, 110],
    show: (
      <div className={`${styles.sheetOfPaper} flex size-full items-center border border-foreground/20 bg-background px-4 text-[14px] leading-snug text-pretty`}>
        Sketch the inbox as a lo‑fi screen so we can settle the layout
      </div>
    ),
  },
  {
    name: 'Flow',
    at: [4, 6, 1, 2],
    phone: [2, 100],
    show: (
      <Sheet width={862} x={-50} y={254}>
        <div style={{ position: 'absolute', width: 1012, height: 720 }}>
          <Flow />
        </div>
      </Sheet>
    ),
  },
  {
    name: 'Color',
    at: [10, 3, 1, 1],
    phone: [1, 60],
    show: (
      <Loose className="gap-2">
        {['--e-primary', '--e-fg', '--e-weak', '--e-node-line', '--e-destructive'].map(c => (
          <i key={c} className="h-full flex-1" style={{ background: `var(${c})` }} />
        ))}
      </Loose>
    ),
  },
  {
    name: 'Status',
    at: [10, 3, 2, 1],
    phone: [1, 60],
    show: (
      <Loose className="items-center justify-between text-[13px]">
        <StatusLabel value="new" />
        <StatusLabel value="planned" />
        <span className="max-md:hidden">
          <PriorityIcon value="high" />
        </span>
      </Loose>
    ),
  },
  { name: 'Brief', at: [1, 3, 3, 4], phone: [1, 220], show: <Sheet width={330} y={14}><Doc /></Sheet> },
  { name: 'Prototype', at: [4, 6, 3, 4], phone: [2, 240], show: <Sheet width={650}>{inbox(false, 760)}</Sheet> },
  { name: 'Wireframe', at: [10, 3, 3, 4], phone: [1, 220], show: <Sheet width={330}>{inbox(true, 760)}</Sheet> },
  { name: 'Handoff canvas', at: [1, 6, 7, 2], phone: [2, 120], show: <Sheet width={640} x={62} y={188}><Canvas /></Sheet> },
  {
    name: 'Components',
    at: [7, 3, 7, 2],
    phone: [1, 120],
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
    at: [10, 3, 7, 2],
    phone: [1, 120],
    show: (
      <div className="grid size-full grid-cols-3 content-center gap-3">
        {agentHarnesses.map(h => (
          <span key={h.title} className={`${styles.sheetOfPaper} aspect-square border border-foreground/20 bg-background p-[22%]`}>
            <img src={h.logo} alt={h.title} className="size-full invert dark:invert-0" />
          </span>
        ))}
      </div>
    ),
  },
];

export function Knoll() {
  return (
    <Plate dots>
      <div className="[container-type:inline-size]">
        <ul className={`${styles.knoll} grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-6 p-4`}>
          {parts.map(({ name, at: [c, cs, r, rs], phone: [pc, ph], show }) => (
            <li key={name} style={{ '--column': `${c} / span ${cs}`, '--row': `${r} / span ${rs}`, '--phone': `span ${pc}`, '--tall': `${ph}px` } as CSSProperties}>
              <p className="mb-2 text-[12px] leading-4 text-muted-foreground">{name}</p>
              <div className="min-h-0 flex-1" inert>
                {show}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Plate>
  );
}
