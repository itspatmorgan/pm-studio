import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowExpand01Icon, ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, HugeiconsIcon } from '../../libraries/icons';
import { outlined } from '../button';
import { dots } from '../figure';
import sheet from '../opens/opens.module.css';
import { TourBar, TourCaption, TourHost, TourPlay, type Tour } from '@unknown-arts/kit/case-study/scene';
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
          {/* Room under the stage for its cast shadow, now that the steps show outside the picture rather than under it. */}
          <div className={`cs-page ${product ?? ''} ${styles.drawn} ${bare ? styles.bare : ''}`} style={bare ? undefined : { paddingBottom: 12 }}>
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

/** `cover` is a picture made to fill a 16 by 9 frame as it is, such as a project's card, rather than a demo drawn and scaled to fit. */
export type Frame = { title: string; line?: string; demo: ReactNode; cover?: boolean };
type Copy = { company: { name: string; logo: string }; subline: string; brief: { when: string; role: string; team: string; outcome: string } };

function Slide({ frame, product, n, of, onOpen }: { frame: Frame; product?: string; n: number; of: number; onOpen: () => void }) {
  const [ref, near] = useNear<HTMLLIElement>();
  // The demo's steps, shown beside its number rather than under its picture: the slide's own words tell the story.
  const [tour, setTour] = useState<Tour | null>(null);
  return (
    <li ref={ref} className={styles.slide}>
      <button type="button" onClick={onOpen} aria-label={`Show: ${frame.title}`} className={`group block w-full cursor-pointer text-left ${styles.shot}`}>
        <span className={`texture-bg relative block ${styles.frame}`}>
          <span inert className="contents">{near && (frame.cover ? <span className="absolute inset-0">{frame.demo}</span> : <TourHost.Provider value={setTour}><Fitted product={product} bare>{frame.demo}</Fitted></TourHost.Provider>)}</span>
          {/* The corner Home's pictures open from, so a slide says it opens the same way. */}
          <span aria-hidden="true" className="absolute right-0 bottom-0 z-10 grid size-8 place-items-center border-t border-l border-(--line) bg-background text-muted-foreground transition-colors group-hover:bg-(--stock) group-hover:text-(--on-stock) group-focus-visible:bg-(--stock) group-focus-visible:text-(--on-stock)">
            <HugeiconsIcon icon={ArrowExpand01Icon} size={14} />
          </span>
        </span>
        <span className={`${small} mt-5 flex h-6 items-center justify-between gap-6`}>
          {n} of {of}
          {tour && <TourBar tour={tour} still />}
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
  const open = (i: number, el?: Element | null) => {
    const box = el?.getBoundingClientRect();
    if (box) setFrom(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`);
    setAt(i);
  };
  const step = (by: number) => setAt(i => (i === null ? i : Math.min(frames.length - 1, Math.max(0, i + by))));
  const shown = at === null ? null : frames[at];
  // The slide on show's steps: the demo plays in the middle and its narration runs under it, in the show's own type.
  const [tour, setTour] = useState<Tour | null>(null);
  const { company, subline, brief } = caseStudy;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${styles.study} scroll-mt-24 md:scroll-mt-28`}>
      {/* On a phone there's no room beside the slides, so what it is comes first, in a line, and the slides lead. */}
      <header className="px-(--inset) md:hidden">
        <h3 aria-hidden="true" className={`${serif} text-[1.5rem] leading-[1.15] tracking-[-0.01em]`}>{title}</h3>
        <p className="mt-3 text-[15px] leading-[1.55] text-pretty">{subline}</p>
      </header>
      <ol ref={track} aria-label={`${title}, a slide at a time`} className={styles.track}>
        <li className={`${styles.cover} max-md:hidden`}>
          {/* One unit, as tall as the slide's frame beside it: the title's capitals start at the frame's top edge and the button ends on
              its bottom one. What it is reads down from the top, its facts closed between two rules; the way in stands apart at the
              foot. */}
          <div className={styles.lockup}>
            <h3 id={`${id}-title`} className={`${serif} text-[1.75rem] leading-[1.15] tracking-[-0.015em] text-balance [text-box:trim-both_cap_alphabetic]`}>{title}</h3>
            <p className="mt-5 text-[15px] leading-[1.6] text-pretty">{subline}</p>
            <dl className="mt-6 border-b border-(--line) text-[14px] leading-snug">
              {/* The outcome is the first slide's own line, so it isn't said twice. */}
              {[['Role', brief.role], ['Team', brief.team]].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[4.5rem_1fr] gap-4 border-t border-(--line) py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {/* An extra way in, for whoever wants the slides large and one at a time: the slides themselves are the first. */}
            <button type="button" onClick={e => open(0, e.currentTarget)} className={`${outlined} mt-auto cursor-pointer self-start`}>
              View as slideshow
              <HugeiconsIcon icon={ArrowExpand01Icon} size={14} aria-hidden="true" />
            </button>
          </div>
        </li>
        {frames.map((f, i) => (
          <Slide key={f.title} frame={f} product={product} n={i + 1} of={frames.length} onOpen={() => open(i, track.current?.children[i + 1])} />
        ))}
      </ol>
      <div className="mt-6 px-(--inset) md:hidden">
        <button type="button" onClick={e => open(0, e.currentTarget)} className={`${outlined} cursor-pointer`}>
          View as slideshow
          <HugeiconsIcon icon={ArrowExpand01Icon} size={14} aria-hidden="true" />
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
            {/* Read top down: where you are (the company, the slide, the way on), then what this slide says, then the picture that
                shows it, with the step it's on said under it like a subtitle. A rule closes the bar; the picture has a field of its own. */}
            <header className="flex h-14 shrink-0 items-center gap-4 border-b border-(--line) pr-2 pl-5 md:gap-6 md:pr-5 md:pl-8">
              {/* The company is enough to say where you are; the slide's own title is the one to read. */}
              <Dialog.Title className="sr-only">{title}</Dialog.Title>
              <span className={`${small} min-w-0 truncate`}>{company.name}</span>
              <span className={`${small} ml-auto shrink-0 max-md:hidden`}>{at === null ? '' : `${at + 1} of ${frames.length}`}</span>
              <div className="max-md:hidden"><div className="flex">
                  <button type="button" aria-label="Previous" disabled={!at} onClick={() => step(-1)} className={`${outlined} w-10 px-0!`}><HugeiconsIcon icon={ArrowLeft01Icon} size={16} /></button>
                  <button type="button" aria-label="Next" disabled={at === frames.length - 1} onClick={() => step(1)} className={`${outlined} -ml-px w-10 px-0!`}><HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
                </div></div>
              <Dialog.Close aria-label="Close" className="max-md:ml-auto grid size-10 shrink-0 cursor-pointer place-items-center text-muted-foreground transition-colors hover:text-foreground">
                <HugeiconsIcon icon={Cancel01Icon} size={18} />
              </Dialog.Close>
            </header>
            {/* The line has the show's whole width, so it stays one line, and is evened out where a narrow screen wraps it. */}
            <div className="shrink-0 px-5 pt-5 pb-5 md:px-8 md:pt-6">
              <p className={`${named} text-balance max-md:text-[1.25rem]`}>{shown?.title}</p>
              {shown?.line && <p className={`${body} mt-1.5 text-balance!`}>{shown.line}</p>}
            </div>
            {/* The picture's field: the picture centered in it, its step said under it, and the field's corner holding pause, as a slide's
                corner holds expand on the page. */}
            <div className={`relative flex min-h-0 flex-1 flex-col border-t border-(--line) ${dots}`}>
              <div className="relative min-h-0 flex-1">
                <div className="absolute inset-5 [container-type:size] md:inset-8">
                  {shown?.cover ? (
                    <div className="grid size-full place-items-center">
                      <div key={at} style={{ width: 'min(100cqw, 100cqh * 16 / 9)' }} className="texture-bg relative aspect-[16/9] border border-(--line)">{shown.demo}</div>
                    </div>
                  ) : (
                    shown && <TourHost.Provider value={setTour}><Fitted key={at} product={product}>{shown.demo}</Fitted></TourHost.Provider>
                  )}
                </div>
              </div>
              {tour && !shown?.cover && (
                <div className="flex shrink-0 flex-col items-center gap-4 px-14 pb-6 text-center md:pb-8">
                  <TourCaption tour={tour} className="relative min-h-6 w-full max-w-[56ch] text-[15px] leading-6 text-balance" />
                  <TourBar tour={tour} play={false} />
                </div>
              )}
              {tour && !shown?.cover && <TourPlay tour={tour} size={14} className="absolute right-0 bottom-0 z-10 grid size-10 cursor-pointer place-items-center border-t border-l border-(--line) bg-background text-muted-foreground transition-colors hover:bg-(--stock) hover:text-(--on-stock) focus-visible:bg-(--stock) focus-visible:text-(--on-stock)" />}
            </div>
            {/* On a phone the way on sits under the thumb. */}
            <nav aria-label="Slides" className="flex h-14 shrink-0 items-center justify-between border-t border-(--line) px-3 md:hidden">
              <button type="button" aria-label="Previous" disabled={!at} onClick={() => step(-1)} className={`${outlined} w-10 px-0!`}><HugeiconsIcon icon={ArrowLeft01Icon} size={16} /></button>
              <span className={small}>{at === null ? '' : `${at + 1} of ${frames.length}`}</span>
              <button type="button" aria-label="Next" disabled={at === frames.length - 1} onClick={() => step(1)} className={`${outlined} w-10 px-0!`}><HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
            </nav>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
