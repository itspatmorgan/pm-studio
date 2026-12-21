import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { ArrowRight01Icon, HugeiconsIcon } from '@/systems/website/libraries/icons';
import { serif } from '../book';
import { link, Out } from '../grid';
import { Divide } from '../divide';
import { solid } from './hooks';
import { rest, type Ctl, type Film, type Knobs } from './knobs';
import styles from './stage.module.css';

// Everything that opens has the same bar over it. A page opens on something to do, gives a reason to go on at every turn, and
// ends on the next page's own question, so there's always somewhere good to go that isn't away.

/** Back to the table, what this is, and what's next. */
export function Bar({ film, next, phone, lit, back = 'Table', onBack, onNext }: { /** Where it goes back to. */ back?: string; film: Film; next: Film; phone: boolean; lit?: boolean; onBack: () => void; onNext: () => void }) {
  const way = 'flex h-full shrink-0 cursor-pointer items-center gap-2.5 px-4 text-[14px] whitespace-nowrap transition-colors lg:px-5';
  return (
    <header className="relative z-10 flex h-[52px] !max-w-none shrink-0 items-center justify-between border-b border-foreground/15 bg-background">
      <button type="button" onClick={onBack} className={`${way} hover:bg-foreground/[0.05]`}>
        {/* The table, seen from above. */}
        {back !== 'Table' && <span aria-hidden="true">←</span>}
        {back === 'Table' && <svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M.6.6h6v5h-6zM8.6.6h8.8v7H8.6zM.6 7.6h6v5.8h-6zM8.6 9.6h3.6v3.8H8.6zM14.2 9.6h3.2v3.8h-3.2z" />
        </svg>}
        {phone ? 'Back' : back}
      </button>
      <p className="flex min-w-0 flex-1 items-baseline justify-center gap-x-3 px-2 text-[14px] text-muted-foreground">
        <span className="truncate">
          <span className="text-foreground">{film.name}</span>
          {film.facts && <span className="max-xl:hidden"> · {film.facts}</span>}
        </span>
        {film.link && !phone && (
          <a href={film.link.href} {...(film.link.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`${link} inline-flex shrink-0 items-center gap-1 !text-muted-foreground hover:!text-foreground`}>
            {film.link.label}
            {film.link.out && <Out size={12} />}
          </a>
        )}
      </p>
      <button type="button" onClick={onNext} aria-label={`Next: ${next.name}`} className={`${way} duration-500 ${lit ? 'bg-foreground text-background' : 'hover:bg-foreground/[0.05]'}`}>
        {phone ? 'Next' : `Next: ${next.name}`}
        <HugeiconsIcon icon={ArrowRight01Icon} size={18} className="shrink-0" />
      </button>
    </header>
  );
}

/** Where every page ends: him, and then the next thing's own question. */
function End({ next, seed, onNext }: { next: Film; seed: number; onNext: () => void }) {
  return (
    <footer className="mt-24 border-t border-foreground/25 lg:mt-40">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-12 gap-y-6 px-5 py-12 lg:px-12 lg:py-16">
        <p className={`${serif} text-[1.75rem] leading-[1.08] tracking-[-0.02em] text-balance lg:text-[2.25rem]`}>Want to talk about any of this?</p>
        <a href="mailto:pm@itspatmorgan.com" className={solid}>
          Email me
        </a>
      </div>
      {/* His own drawing: it divides as it's scrolled to, makes room for the pointer, and a press divides a cell again. */}
      <Divide wide seed={seed} />
      <button type="button" onClick={onNext} className="group block w-full cursor-pointer bg-foreground text-left text-background">
        <span className="mx-auto flex max-w-[1320px] flex-col justify-between gap-16 px-5 py-10 lg:min-h-[56vh] lg:px-12 lg:py-14">
          <span className="text-[16px] opacity-70">Next: {next.name}</span>
          <span className={`${serif} flex items-end justify-between gap-8 text-[2.5rem] leading-[1.02] font-[380] tracking-[-0.03em] text-balance lg:text-[clamp(3.5rem,7vw,6.75rem)]`}>
            <span className="max-w-[14ch]">{next.ask}</span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={64} strokeWidth={1.1} className="shrink-0 transition-transform duration-300 group-hover:translate-x-2 max-lg:size-10" />
          </span>
        </span>
      </button>
    </footer>
  );
}

export function Page({ film, next, to, phone, onLeave, onClose, onNext, onVisit, show }: { film: Film; show: (c: Ctl) => ReactNode; next: Film; to?: Partial<Knobs>; phone: boolean; onLeave: () => void; onClose: () => void; onNext: () => void; onVisit: Ctl['visit'] }) {
  const still = useReduced();
  const stage = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const [now, setNow] = useState<Knobs>({ ...rest, ...film.begin, ...to });
  useLayoutEffect(() => {
    scroller.current?.focus({ preventScroll: true });
    if (still) return;
    stage.current?.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease' });
    body.current?.animate({ transform: ['translateY(28px)', 'none'] }, { duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as it opens
  }, []);
  const close = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    onLeave();
    if (!stage.current || still) return onClose();
    stage.current.animate({ opacity: [1, 0] }, { duration: 280, easing: 'ease', fill: 'forwards' }).onfinish = onClose;
  }, [onClose, onLeave, still]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => !e.defaultPrevented && e.key === 'Escape' && close();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [close]);
  const c: Ctl = { now, set: k => setNow(n => ({ ...n, ...k })), hold: () => {}, visit: onVisit, playing: !still, pose: 'front', still, phone };
  return (
    <div ref={stage} role="region" aria-label={film.name} className={styles.stage}>
      <Bar film={film} next={next} phone={phone} onBack={close} onNext={onNext} />
      <div ref={scroller} tabIndex={-1} className={styles.page}>
        <div ref={body}>{show(c)}</div>
        <End next={next} seed={film.id.length * 7 + film.id.charCodeAt(0)} onNext={onNext} />
      </div>
    </div>
  );
}
