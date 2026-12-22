import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowExpand01Icon, ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, HugeiconsIcon, PlayIcon } from '../../libraries/icons';
import { button, outlined } from '../button';
import { dots } from '../figure';
import sheet from '../opens/opens.module.css';
import { usePortal } from '../provider';
import { body, name as named, serif, small } from '../type';
import study from './case-study.module.css';
import styles from './strip.module.css';

// A case study as a row of its slides, for a page that gathers them, under its company's title block. It runs off the page to the
// right: first what it is, then the product at work, then each point with its demo, to scroll along a slide at a
// time. Any slide opens the case study over the page, as a show, from that point. Each demo is made only as it nears the screen.

/** The width a demo is drawn at: a laptop's column, or a phone's where its box is a phone's, so it lays itself out as it would there.
 *  It's then scaled down whole to fit its box. */
const drawnAt = (box: number) => (box < 480 ? 600 : 960);

/** A demo, drawn as on its page and scaled down whole to fit its box, in the setting its own page gives it. */
function Fitted({ product, fill = false, bare = false, children }: { product?: string; /** Scaled to its box's width and as tall as that makes it, rather than scaled whole into a box of its own height. */ fill?: boolean; /** Without its own caption, controls and shadow, where what holds it says what it is. */ bare?: boolean; children: ReactNode }) {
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
          <div className={`cs-page ${product ?? ''} ${styles.drawn} ${bare ? styles.bare : ''}`}>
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
type Copy = { company: { name: string; logo: string }; subline: string; brief: { when: string; role: string; team: string; outcome: string } };

function Slide({ frame, product, n, of, onOpen }: { frame: Frame; product?: string; n: number; of: number; onOpen: () => void }) {
  const [ref, near] = useNear<HTMLLIElement>();
  return (
    <li ref={ref} className={styles.slide}>
      <button type="button" onClick={onOpen} aria-label={`Show: ${frame.title}`} className={`group block w-full cursor-pointer text-left ${styles.shot}`}>
        <span inert className={`texture-bg relative block ${styles.frame}`}>{near && <Fitted product={product} bare>{frame.demo}</Fitted>}</span>
        <span className={`${small} mt-5 flex items-center gap-2`}>
          {n} of {of}
          <HugeiconsIcon icon={ArrowExpand01Icon} size={13} aria-hidden="true" className="opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
        </span>
        <span className={`${named} mt-2 block max-md:text-[1.125rem]`}>{frame.title}</span>
        {frame.line && <span className={`${body} mt-2 block max-w-[52ch] max-md:hidden`}>{frame.line}</span>}
      </button>
    </li>
  );
}

/** One case study, told whole by its slides: `frames` are the hero first, then each point, and stepping through them is the way in. */
export function CaseStudyRow({ id, title, caseStudy, product, frames }: { id: string; title: string; caseStudy: Copy; /** The demos' own class, as on its page. */ product?: string; frames: Frame[] }) {
  const track = useRef<HTMLOListElement>(null);
  const container = usePortal();
  const [at, setAt] = useState<number | null>(null);
  const [from, setFrom] = useState('50% 50%');
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const read = () => setEdge({ start: t.scrollLeft < 8, end: t.scrollLeft + t.clientWidth > t.scrollWidth - 8 });
    read();
    t.addEventListener('scroll', read, { passive: true });
    return () => t.removeEventListener('scroll', read);
  }, []);
  const open = (i: number, el?: Element | null) => {
    const box = el?.getBoundingClientRect();
    if (box) setFrom(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`);
    setAt(i);
  };
  const step = (by: number) => setAt(i => (i === null ? i : Math.min(frames.length - 1, Math.max(0, i + by))));
  /** A slide along, the way the arrows go. */
  const along = (by: number) => {
    const t = track.current;
    const slide = t?.children[1] as HTMLElement | undefined;
    if (t && slide) t.scrollBy({ left: by * (slide.offsetWidth + 40), behavior: 'smooth' });
  };
  const shown = at === null ? null : frames[at];
  const { subline, brief } = caseStudy;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${styles.study} scroll-mt-24 md:scroll-mt-28`}>
      {/* On a phone there's no room beside the slides, so what it is comes first, in a line, and the slides lead. */}
      <header className="px-(--inset) md:hidden">
        <h3 aria-hidden="true" className={`${serif} text-[1.5rem] leading-[1.15] tracking-[-0.01em]`}>{title}</h3>
        <p className="mt-3 text-[15px] leading-[1.55] text-pretty">{subline}</p>
      </header>
      <ol ref={track} aria-label={`${title}, a slide at a time`} className={styles.track}>
        <li className={`${styles.cover} max-md:hidden`}>
          {/* One voice from title to line: the title a step up in the serif, the line in the words' own ink and size, close under it. */}
          <h3 id={`${id}-title`} className={`${serif} text-[1.75rem] leading-[1.15] tracking-[-0.015em] text-balance`}>{title}</h3>
          <p className="mt-4 text-[16px] leading-[1.55] text-pretty">{subline}</p>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-(--line) pt-4 text-[14px]">
            {/* The outcome is the hero's own line, so it isn't said twice. */}
            <div><dt className="text-muted-foreground">Role</dt><dd className="mt-1">{brief.role}</dd></div>
            <div><dt className="text-muted-foreground">Team</dt><dd className="mt-1">{brief.team}</dd></div>
          </dl>
          <div className="mt-8 flex items-center justify-between gap-6">
            <button type="button" onClick={e => open(0, e.currentTarget)} className={`${button()} cursor-pointer`}>
              <HugeiconsIcon icon={PlayIcon} size={14} aria-hidden="true" />
              Step through it
            </button>
            <span className="flex">
              <button type="button" aria-label="Back a slide" disabled={edge.start} onClick={() => along(-1)} className={`${outlined} w-10 px-0!`}><HugeiconsIcon icon={ArrowLeft01Icon} size={16} /></button>
              <button type="button" aria-label="On a slide" disabled={edge.end} onClick={() => along(1)} className={`${outlined} -ml-px w-10 px-0!`}><HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
            </span>
          </div>
        </li>
        {frames.map((f, i) => (
          <Slide key={f.title} frame={f} product={product} n={i + 1} of={frames.length} onOpen={() => open(i, track.current?.children[i + 1])} />
        ))}
      </ol>
      <div className="mt-6 px-(--inset) md:hidden">
        <button type="button" onClick={e => open(0, e.currentTarget)} className={`${button()} cursor-pointer`}>
          <HugeiconsIcon icon={PlayIcon} size={14} aria-hidden="true" />
          Step through it
        </button>
      </div>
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
                <div className="flex">
                  <button type="button" aria-label="Previous" disabled={!at} onClick={() => step(-1)} className={`${outlined} w-10 px-0!`}><HugeiconsIcon icon={ArrowLeft01Icon} size={16} /></button>
                  <button type="button" aria-label="Next" disabled={at === frames.length - 1} onClick={() => step(1)} className={`${outlined} -ml-px w-10 px-0!`}><HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
                </div>
              </div>
            </footer>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
