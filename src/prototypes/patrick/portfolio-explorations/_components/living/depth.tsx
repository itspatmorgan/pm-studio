import { useEffect, useRef, useState, type ReactNode } from 'react';
import { FormatContext, type Format } from '@/systems/website/components/case-study';
import { GalleryGrowth, Handoff, ScopeCheck, Workspace } from '@/systems/website/components/studio-case';
import { AdeJobs, AutoAccepted, AutomationConfig, JobReview, MessageDetail } from '@/systems/website/components/sublime';
import { serif } from '../book';
import styles from './living.module.css';

// What's under a page of the book: the whole case study, opened where you are. The words and the product screens are the case
// study's own. Nothing in it is put on the page until it's opened.

const FRAME: Format = { width: 1200, height: 900, inset: 64, top: 56, ring: 12 };

export function Scene({ product, height = 480, pad = 0, children }: { product: string; /** How high it is, where it's 640 wide. */ height?: number; pad?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setScale(el.clientWidth / 640));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={ref} className="texture-bg relative overflow-hidden border border-foreground/20" style={{ aspectRatio: `640 / ${height}` }}>
      {scale > 0 && (
        <div className={`cs-page ${product} absolute top-0 left-0 origin-top-left [&_.cs-tour]:!hidden`} style={{ padding: 0, margin: 0, maxWidth: 'none', width: 640 - pad * 2, height: height - pad * 2, top: pad * scale, left: pad * scale, transform: `scale(${scale})` }}>
          <FormatContext.Provider value={FRAME}>{children}</FormatContext.Provider>
        </div>
      )}
    </div>
  );
}

type Step = { title: string; line: string; show: ReactNode };
export const emailStory: Step[] = [
  { title: 'Each missed threat needed a new rule', line: 'An engineer wrote and tested each rule by hand, so a fix took days or weeks.', show: <MessageDetail variant="gap" /> },
  { title: 'The agent writes rules that people can read and change', line: 'Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off.', show: <JobReview /> },
  { title: 'The agent starts where the team finds the threat', line: 'One click beside the verdict starts a job, and the job page shows each step ADÉ does.', show: <MessageDetail variant="handoff" /> },
  { title: 'Each rule shows what it would catch before it goes live', line: 'ADÉ runs each rule on the last 14 days of email and shows what it catches and wrongly blocks.', show: <AutoAccepted /> },
  { title: 'Each team decides how much the agent does alone', line: 'A team sets when ADÉ starts a job and the test score a rule needs to go live.', show: <AutomationConfig /> },
  { title: 'Missed threats now get a rule in under 2 hours', line: 'A fix that took an engineer days or weeks now arrives as a rule ready to accept.', show: <AdeJobs /> },
];
export const studioStory: Step[] = [
  { title: 'The whole product team designs in one place', line: 'About a dozen people have made hundreds of prototypes, with several more each week.', show: <GalleryGrowth /> },
  { title: 'Agents work from context and skills designed for the team', line: 'A deliberate suite of rules, product context and skills shapes what each agent knows and does.', show: <Workspace /> },
  { title: 'No one can break anyone else’s work', line: 'Changes in a person’s own work approve themselves; anything shared gets a review.', show: <ScopeCheck /> },
  { title: 'Engineering builds from the prototype itself', line: 'The prototype’s folder is the handoff: its screens, its canvas and the notes that explain them.', show: <Handoff /> },
];

export function Depth({ open, onOpen, product, name, steps }: { open: boolean; onOpen: (open: boolean) => void; product: string; name: string; steps: Step[] }) {
  const [kept, setKept] = useState(open);
  if (open && !kept) setKept(true);
  return (
    <div className={styles.depth} data-open={open || undefined}>
      <button type="button" aria-expanded={open} onClick={() => onOpen(!open)} className={styles.pull}>
        <span className={styles.plus} aria-hidden="true" />
        {open ? `Close ${name}` : `Open ${name}`}
      </button>
      <div className={styles.fold} inert={!open} onTransitionEnd={e => e.target === e.currentTarget && !open && setKept(false)}>
        <div>
          {kept && (
            <ol className="grid gap-x-10 gap-y-14 pt-12 md:grid-cols-2 lg:gap-x-16 lg:gap-y-20">
              {steps.map(s => (
                <li key={s.title}>
                  <h3 className={`${serif} text-[1.375rem] leading-[1.2] tracking-[-0.01em]`}>{s.title}</h3>
                  <p className="mt-2 mb-5 min-h-[3em] max-w-[52ch] text-[15px] leading-relaxed text-pretty text-muted-foreground">{s.line}</p>
                  <Scene product={product}>{s.show}</Scene>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
