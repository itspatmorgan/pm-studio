import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowExpand01Icon, ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, HugeiconsIcon } from '../../libraries/icons';
import { celled, outlined } from '../button';
import { corners } from '../figure';
import sheet from '../opens/opens.module.css';
import { DemoStart } from '@unknown-arts/kit/case-study/ProjectCardStage';
import { TourBar, TourCaption, TourHost, TourPlay, TallRoom, type Tour } from '@unknown-arts/kit/case-study/scene';
import { usePortal } from '../provider';
import { body, name as named, serif, small } from '../type';
import study from './case-study.module.css';
import type { Company } from './company';
import styles from './strip.module.css';

// A case study as a row of its slides, for a page that gathers them, under its company's title block. It runs off the page to the
// right: first what it is, then the product at work, then each point with its demo, to scroll along a slide at a
// time. Any slide opens the case study over the page, as a show, from that point. Each demo is made only as it nears the screen.

/** The width a demo is drawn at: a laptop's column, or a phone's where its box is a phone's, so it lays itself out as it would there.
 *  It's then scaled down whole to fit its box. */
const drawnAt = (box: number) => (box < 480 ? 600 : 960);

/** A demo, drawn as on its page and scaled down whole to fit its box, in the setting its own page gives it. */
function Fitted({ product, fill = false, bare = false, upTo = 1, children }: { product?: string; /** Scaled to its box's width and as tall as that makes it, rather than scaled whole into a box of its own height. */ fill?: boolean; /** Without its own caption, controls and shadow, where what holds it says what it is. */ bare?: boolean; /** How far past its drawn size it may grow to fill its box. */ upTo?: number; children: ReactNode }) {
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
      setSize({ width, height, scale: fill ? b.clientWidth / width : Math.min(upTo, b.clientWidth / width, b.clientHeight / Math.max(1, height)) });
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

/** `cover` is a picture made to fill a 16 by 9 frame as it is, such as a project's card, rather than a demo drawn and scaled to fit. A
 *  card among the demos plays as they do, over and over. */
export type Frame = { title: string; line?: string; demo: ReactNode; cover?: boolean };
type Copy = { company: Company; subline: string; brief: { when: string; role: string; team: string; outcome: string } };

function Slide({ frame, product, n, of, onOpen }: { frame: Frame; product?: string; n: number; of: number; onOpen: () => void }) {
  const [ref, near] = useNear<HTMLLIElement>();
  // The demo's steps, shown beside its number rather than under its picture: the slide's own words tell the story.
  const [tour, setTour] = useState<Tour | null>(null);
  return (
    <li ref={ref} className={styles.slide}>
      <button type="button" onClick={onOpen} aria-label={`Show: ${frame.title}`} className={`group block w-full cursor-pointer text-left ${styles.shot}`}>
        <span className={`relative block bg-background ${styles.frame}`}>
          <span inert className="contents">{near && <TourHost.Provider value={setTour}>{frame.cover ? <span className="absolute inset-0"><DemoStart.Provider value="loop">{frame.demo}</DemoStart.Provider></span> : <TallRoom.Provider value={false}><Fitted product={product} bare>{frame.demo}</Fitted></TallRoom.Provider>}</TourHost.Provider>}</span>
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
        {frame.line && <span className={`${body} mt-2 block max-md:hidden`}>{frame.line}</span>}
      </button>
    </li>
  );
}

/** One case study, told whole by its slides: `frames` are the hero first, then each point, and stepping through them is the way in. */
export function CaseStudyRow({ id, title, caseStudy, product, frames }: { id: string; title: string; caseStudy: Copy; /** The demos' own class, as on its page. */ product?: string; frames: Frame[] }) {
  const track = useRef<HTMLOListElement>(null);
  const show = useRef<HTMLDivElement>(null);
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
  // The slide on show's steps: the demo has the field to itself, and its narration and controls are at the foot.
  const [tour, setTour] = useState<Tour | null>(null);
  const playing = shown ? tour : null;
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
          {/* The title's capitals start at the top edge of the slide's frame beside it, and the rest reads down from there: what it is, its
              facts closed between two rules, then the way in. */}
          <div className="flex flex-col">
            <h3 id={`${id}-title`} className={`${serif} text-[1.75rem] leading-[1.15] tracking-[-0.015em] text-balance [text-box:trim-both_cap_alphabetic]`}>{title}</h3>
            <p className="mt-5 text-[15px] leading-[1.6] text-pretty lg:mt-7">{subline}</p>
            <dl className="mt-6 lg:mt-8 border-b border-(--line) text-[14px] leading-snug">
              {/* The outcome is the first slide's own line, so it isn't said twice. */}
              {[['Role', brief.role], ['Team', brief.team]].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[4.5rem_1fr] gap-4 border-t border-(--line) py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {/* An extra way in, for whoever wants the slides large and one at a time: the slides themselves are the first. */}
            <button type="button" onClick={e => open(0, e.currentTarget)} className={`${outlined} mt-6 cursor-pointer self-start lg:mt-8`}>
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
          {/* The show itself has the keyboard when it opens, so the arrows work and no button lights up until Tab goes to it. A click
              doesn't leave a button with the keyboard either, or the next arrow would light whichever was last pressed. */}
          <Dialog.Popup
            ref={show}
            initialFocus={show}
            onMouseDown={e => {
              if ((e.target as Element).closest('button')) e.preventDefault();
            }}
            onKeyDown={e => {
              if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
              if (e.key === 'ArrowRight') step(1);
              if (e.key === 'ArrowLeft') step(-1);
            }}
            className={`${sheet.sheet} fixed inset-0 z-50 flex flex-col border-(--line) bg-background text-foreground outline-none md:inset-6 md:border lg:inset-x-12 lg:inset-y-8`}
            style={{ '--from': from } as never}
          >
            {/* A ruled bar, the picture on its field, and a ruled bar. On top is only what this slide says; what works the show is at the foot. */}
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <header className="flex shrink-0 items-stretch border-b border-(--line)">
              <div aria-live="polite" className="min-w-0 flex-1 px-5 py-5 md:px-8">
                <p className={`${named} text-balance max-md:text-[1.25rem]`}>{shown?.title}</p>
                {shown?.line && <p className={`${body} mt-2`}>{shown.line}</p>}
              </div>
              <Dialog.Close aria-label="Close" className={celled}>
                <HugeiconsIcon icon={Cancel01Icon} size={18} />
              </Dialog.Close>
            </header>
            <div className={`relative min-h-0 flex-1 ${corners}`}>
              <div className="absolute inset-5 [container-type:size] md:inset-8">
                <TourHost.Provider value={setTour}>{shown?.cover ? (
                  <div className="grid size-full place-items-center">
                    <div key={at} style={{ width: 'min(100cqw, 100cqh * 16 / 9)' }} className="pc-lifted relative aspect-[16/9]"><DemoStart.Provider value="loop">{shown.demo}</DemoStart.Provider></div>
                  </div>
                ) : (
                  shown && <Fitted key={at} product={product} upTo={1.5}>{shown.demo}</Fitted>
                )}</TourHost.Provider>
              </div>
              {/* The picture's progress is the line under it, so it can't be taken for the slide's number in the bar. With one step
                  or none there's nothing to count, and the bar's own rule shows. */}
              {playing && playing.steps.length > 1 && <div className={styles.steps}><TourBar tour={playing} play={false} /></div>}
            </div>
            {/* On a phone the foot has no room for a step's words, so they're over it, laid in one place, so it's as tall as the longest from the start. */}
            {playing?.caption !== undefined && (
              <div className={`${small} grid shrink-0 border-t border-(--line) px-5 py-3 md:hidden`}>
                {playing.steps.map((s, i) => <span key={i} aria-hidden="true" className="invisible col-start-1 row-start-1">{s.caption}</span>)}
                <TourCaption tour={playing} className="relative col-start-1 row-start-1" />
              </div>
            )}
            {/* On the left the step the picture is on, pause first so it holds still as the words change; on the right the slide. */}
            <footer className="flex h-14 shrink-0 items-stretch border-t border-(--line)">
              {playing && (
                <>
                  <TourPlay tour={playing} size={14} className={`${celled} border-r border-l-0!`} />
                  {playing.caption !== undefined && <TourCaption tour={playing} className={`${small} relative min-w-0 flex-1 self-center pl-5 text-pretty max-md:hidden`} />}
                </>
              )}
              {/* At either end the button is only marked as off, so it keeps the keyboard and the arrows still work. */}
              <nav aria-label="Slides" className="ml-auto flex shrink-0 items-stretch pl-5">
                <span className={`${small} mr-5 self-center`}>{at === null ? '' : `${at + 1} of ${frames.length}`}</span>
                <button type="button" aria-label="Previous" aria-disabled={!at} onClick={() => step(-1)} className={celled}><HugeiconsIcon icon={ArrowLeft01Icon} size={18} /></button>
                <button type="button" aria-label="Next" aria-disabled={at === frames.length - 1} onClick={() => step(1)} className={celled}><HugeiconsIcon icon={ArrowRight01Icon} size={18} /></button>
              </nav>
            </footer>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
