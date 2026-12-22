import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowExpand01Icon, ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, HugeiconsIcon } from '../../libraries/icons';
import { cornered, outlined } from '../button';
import { dots } from '../figure';
import sheet from '../opens/opens.module.css';
import { usePortal } from '../provider';
import { body, caption, name as named, serif, small } from '../type';
import study from './case-study.module.css';
import styles from './strip.module.css';

// A case study's product at work, as a figure for a page that gathers them: its hero, large, then each point's demo in a row under it
// that runs off the page's right edge to say there's more. Pressing any opens the case study as a show over the page, at that point,
// to step through a point at a time. Each demo is made only as it nears the screen.

/** The width a demo is drawn at: a laptop's column, or a phone's where its box is a phone's, so it lays itself out as it would there.
 *  It's then scaled down whole to fit its box. */
const drawnAt = (box: number) => (box < 480 ? 600 : 960);

/** A demo, drawn as on its page and scaled down whole to fit its box, in the setting its own page gives it. */
function Fitted({ product, fill = false, children }: { product?: string; /** Drawn at its box's own width, as tall as it is, rather than scaled whole into the box. */ fill?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const drawn = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 960, scale: 0, height: 0 });
  useEffect(() => {
    const [b, d] = [box.current, drawn.current];
    if (!b || !d) return;
    const fit = () => {
      const width = fill ? b.clientWidth : drawnAt(b.clientWidth);
      d.style.width = `${width}px`;
      const height = d.offsetHeight;
      setSize({ width, height, scale: fill ? b.clientWidth / width : Math.min(1, b.clientWidth / width, b.clientHeight / Math.max(1, height)) });
    };
    const seen = new ResizeObserver(fit);
    seen.observe(b);
    seen.observe(d);
    return () => seen.disconnect();
  }, []);
  const { width, height, scale } = size;
  return (
    <div ref={box} style={fill ? { height: height * scale } : undefined} className={`grid overflow-hidden ${fill ? 'relative place-items-start' : 'absolute inset-0 place-items-center'}`}>
      <div style={{ width: width * scale, height: height * scale }} className="relative">
        <div ref={drawn} className={study.study} style={{ width, transform: `scale(${scale})`, transformOrigin: 'top left', visibility: scale ? 'visible' : 'hidden' }}>
          <div className={`cs-page ${product ?? ''} ${styles.drawn}`}>
            <div className="cs-slide">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Whether a box has come near the screen yet, so what's in it is made only then. Once near, it stays made. */
function useNear<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px' });
    seen.observe(el);
    return () => seen.disconnect();
  }, [near]);
  return [ref, near] as const;
}

export type Frame = { title: string; line?: string; demo: ReactNode };

function Thumb({ frame, product, onOpen }: { frame: Frame; product?: string; onOpen: () => void }) {
  const [ref, near] = useNear<HTMLLIElement>();
  return (
    <li ref={ref} className={styles.thumb}>
      <button type="button" onClick={onOpen} aria-label={`Show: ${frame.title}`} className="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden border border-(--line) transition-colors hover:border-(--pen) focus-visible:border-(--pen)">
        <span inert>{near && <Fitted product={product}>{frame.demo}</Fitted>}</span>
        <span aria-hidden="true" className="absolute right-0 bottom-0 grid size-8 place-items-center border-t border-l border-(--line) bg-background text-muted-foreground transition-colors group-hover:bg-(--stock) group-hover:text-(--on-stock) group-focus-visible:bg-(--stock) group-focus-visible:text-(--on-stock)">
          <HugeiconsIcon icon={ArrowExpand01Icon} size={14} />
        </span>
      </button>
      <p className={`${caption} mt-3`}>{frame.title}</p>
    </li>
  );
}

/** The figure for a case study in an Item: `frames` are the hero first, then each point. `title` names the show. */
export function CaseStudyFigure({ title, product, frames, more }: { title: string; /** The demos' own class, as on its page. */ product?: string; frames: Frame[]; /** The way into the full page, in the show. */ more?: ReactNode }) {
  const container = usePortal();
  const [at, setAt] = useState<number | null>(null);
  const [from, setFrom] = useState('50% 50%');
  const [heroRef, heroNear] = useNear<HTMLDivElement>();
  const open = (i: number, el?: Element | null) => {
    const box = el?.getBoundingClientRect();
    if (box) setFrom(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`);
    setAt(i);
  };
  const step = (by: number) => setAt(i => (i === null ? i : Math.min(frames.length - 1, Math.max(0, i + by))));
  const [hero, ...points] = frames;
  const shown = at === null ? null : frames[at];
  return (
    <div>
      <div ref={heroRef} className="relative min-h-40">
        <div inert>{heroNear && <Fitted product={product} fill>{hero.demo}</Fitted>}</div>
        <button type="button" onClick={e => open(0, e.currentTarget.parentElement)} className={cornered}>
          Step through it
          <HugeiconsIcon icon={ArrowExpand01Icon} size={14} aria-hidden="true" />
        </button>
      </div>
      <ol aria-label="Its points, each with the product doing it" className={styles.row}>
        {points.map((f, i) => (
          <Thumb key={f.title} frame={f} product={product} onOpen={() => open(i + 1, document.activeElement)} />
        ))}
      </ol>
      <Dialog.Root open={at !== null} onOpenChange={o => !o && setAt(null)}>
        <Dialog.Portal container={container}>
          <Dialog.Backdrop className={`${sheet.behind} fixed inset-0 z-40 bg-background/85`} />
          <Dialog.Popup
            onKeyDown={e => {
              if (e.key === 'ArrowRight') step(1);
              if (e.key === 'ArrowLeft') step(-1);
            }}
            className={`${sheet.sheet} fixed inset-0 z-50 flex flex-col border-(--line) bg-background text-foreground outline-none md:inset-6 md:border lg:inset-x-12 lg:inset-y-8`}
            style={{ '--from': from } as never}
          >
            <header className="flex h-14 shrink-0 items-center gap-6 border-b border-(--line) pr-2 pl-5">
              <Dialog.Title className={`${serif} min-w-0 truncate [white-space:nowrap]! text-[1.25rem] leading-[1.3]`}>{title}</Dialog.Title>
              <span className={`${small} ml-auto shrink-0`}>{at === null ? '' : `${at + 1} of ${frames.length}`}</span>
              <Dialog.Close aria-label="Close" className="grid size-10 shrink-0 cursor-pointer place-items-center text-muted-foreground transition-colors hover:text-foreground">
                <HugeiconsIcon icon={Cancel01Icon} size={18} />
              </Dialog.Close>
            </header>
            <div className={`relative min-h-0 flex-1 ${dots}`}>
              <div className="absolute inset-4 md:inset-8">{shown && <Fitted key={at} product={product}>{shown.demo}</Fitted>}</div>
            </div>
            <footer className="flex shrink-0 items-end gap-6 border-t border-(--line) px-5 py-4 md:px-8 md:py-5">
              <div className="min-w-0 flex-1">
                <p className={named}>{shown?.title}</p>
                {shown?.line && <p className={`${body} mt-1 max-w-[62ch]`}>{shown.line}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-5">
                <span className="max-sm:hidden">{more}</span>
                <div className="flex">
                  <button type="button" aria-label="Previous" disabled={!at} onClick={() => step(-1)} className={`${outlined} w-10 px-0!`}><HugeiconsIcon icon={ArrowLeft01Icon} size={16} /></button>
                  <button type="button" aria-label="Next" disabled={at === frames.length - 1} onClick={() => step(1)} className={`${outlined} -ml-px w-10 px-0!`}><HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
                </div>
              </div>
            </footer>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
