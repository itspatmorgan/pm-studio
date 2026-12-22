import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowExpand01Icon, ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, HugeiconsIcon } from '../../libraries/icons';
import { outlined } from '../button';
import { dots } from '../figure';
import sheet from '../opens/opens.module.css';
import { usePortal } from '../provider';
import { body, name as named, serif, small } from '../type';
import study from './case-study.module.css';
import styles from './strip.module.css';

// A case study as a strip, for a page that gathers them: its company, its title and line, then its product at work, the hero first
// and big and each point's demo after it, running off the page to the right to say there's more. Pressing one opens the case
// study as a show over the page, at that point, to step through a point at a time.

export type Frame = { title: string; line?: string; demo: ReactNode };
type Copy = { company: { name: string; logo: string }; subline: string };

/** The width a demo is drawn at: a laptop's column, or a phone's where its box is a phone's, so it lays itself out as it would there.
 *  It's then scaled down whole to fit its box. */
const drawnAt = (box: number) => (box < 480 ? 600 : 960);

/** A demo, drawn as on its page and scaled down whole to fit its box, in the setting its own page gives it. */
function Fitted({ product, children }: { product?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const drawn = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 960, scale: 0, height: 0 });
  useEffect(() => {
    const [b, d] = [box.current, drawn.current];
    if (!b || !d) return;
    const fit = () => {
      const width = drawnAt(b.clientWidth);
      d.style.width = `${width}px`;
      const height = d.offsetHeight;
      setSize({ width, height, scale: Math.min(1, b.clientWidth / width, b.clientHeight / Math.max(1, height)) });
    };
    const seen = new ResizeObserver(fit);
    seen.observe(b);
    seen.observe(d);
    return () => seen.disconnect();
  }, []);
  const { width, height, scale } = size;
  return (
    <div ref={box} className="absolute inset-0 grid place-items-center overflow-hidden">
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

function Tile({ frame, product, lead, onOpen }: { frame: Frame; product?: string; lead: boolean; onOpen: () => void }) {
  const [ref, near] = useNear<HTMLLIElement>();
  return (
    <li ref={ref} className={`${styles.tile} ${lead ? styles.lead : ''}`}>
      <button type="button" onClick={onOpen} aria-label={`Open: ${frame.title}`} className={`group relative block w-full cursor-pointer text-left ${styles.frame}`}>
        <span inert>{near && <Fitted product={product}>{frame.demo}</Fitted>}</span>
        <span aria-hidden="true" className="absolute right-0 bottom-0 grid size-8 place-items-center border-t border-l border-(--line) bg-background text-muted-foreground transition-colors group-hover:bg-(--stock) group-hover:text-(--on-stock) group-focus-visible:bg-(--stock) group-focus-visible:text-(--on-stock)">
          <HugeiconsIcon icon={ArrowExpand01Icon} size={14} />
        </span>
      </button>
      <p className={`${serif} mt-3 text-[15px] leading-snug text-balance`}>{frame.title}</p>
    </li>
  );
}

export function CaseStudyStrip({ id, title, caseStudy, product, frames, more }: { id: string; title: string; caseStudy: Copy; /** The demos' own class, as on its page. */ product?: string; /** The hero first, then each point. */ frames: Frame[]; /** The way into the full page. */ more?: ReactNode }) {
  const strip = useRef<HTMLOListElement>(null);
  const container = usePortal();
  const [at, setAt] = useState<number | null>(null);
  const [from, setFrom] = useState('50% 50%');
  const open = (i: number, el?: Element | null) => {
    const box = el?.getBoundingClientRect();
    if (box) setFrom(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`);
    setAt(i);
  };
  const step = (by: number) => setAt(i => (i === null ? i : Math.min(frames.length - 1, Math.max(0, i + by))));
  const slide = (by: number) => {
    const s = strip.current;
    if (s) s.scrollBy({ left: by * s.clientWidth * 0.6, behavior: 'smooth' });
  };
  const shown = at === null ? null : frames[at];
  return (
    <article aria-labelledby={id} className={styles.study}>
      <header className={styles.head}>
        <p className={`${small} cs-company flex items-center gap-2.5`}><img src={caseStudy.company.logo} width={30} height={30} alt="" />{caseStudy.company.name}</p>
        <div className="mt-4 grid gap-x-14 gap-y-4 md:grid-cols-12 md:items-end">
          <h2 id={id} className={`${serif} text-(length:--heading) leading-[1.08] tracking-[-0.02em] text-balance md:col-span-7`}>{title}</h2>
          <div className="md:col-span-5">
            <p className={body}>{caseStudy.subline}</p>
            <div className="mt-4 flex items-center justify-between gap-6">
              {more}
              <div className="flex max-md:hidden">
                <button type="button" aria-label="Back" onClick={() => slide(-1)} className={`${outlined} px-0! w-10`}><HugeiconsIcon icon={ArrowLeft01Icon} size={16} /></button>
                <button type="button" aria-label="Along" onClick={() => slide(1)} className={`${outlined} -ml-px px-0! w-10`}><HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <ol ref={strip} aria-label={`${title}, its product at work`} className={styles.strip}>
        {frames.map((f, i) => (
          <Tile key={f.title} frame={f} product={product} lead={i === 0} onOpen={() => open(i, strip.current?.children[i])} />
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
                  <button type="button" aria-label="Previous" disabled={!at} onClick={() => step(-1)} className={`${outlined} px-0! w-10`}><HugeiconsIcon icon={ArrowLeft01Icon} size={16} /></button>
                  <button type="button" aria-label="Next" disabled={at === frames.length - 1} onClick={() => step(1)} className={`${outlined} -ml-px px-0! w-10`}><HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
                </div>
              </div>
            </footer>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </article>
  );
}
