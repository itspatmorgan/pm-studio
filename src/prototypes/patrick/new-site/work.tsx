/** @studio-id t8xta0xmfn90ds57 */
import { useState } from 'react';
import { Link } from '@module/prototypes';
import { everyEssay, through } from '@/systems/paper/components/essay-timeline';
import { Caption } from '@/systems/paper/components/figure';
import { Field as HatchField } from '@/systems/paper/components/hatch';
import { MediaRow } from '@/systems/paper/components/media-card';
import { Passage } from '@/systems/paper/components/ovid';
import { wide } from '@/systems/paper/components/section';
import { social } from '@/systems/paper/components/site-shell';
import { nameLink, serif, statement } from '@/systems/paper/components/type';
import { WorkCard } from '@/systems/paper/components/work-card';
import { roles, type Role } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { features, work } from './_data/site';
import { Site } from './_components/site';
import styles from './_components/site.module.css';
import banner from './assets/unknown-arts.webp';

// Work, as itspatmorgan.com/work has it: one column down a line, each job with its case studies under it, then writing and talks in rows.
// Over it is a drawing of the same career to scale, which is the way in to any job.

const FIRST = 2012;
const END = 2027;
const NOW = 2026.97;
const place = (y: number) => `${((y - FIRST) / (END - FIRST)) * 100}%`;
const span = ({ dateRange }: Role) => {
  const [a, b] = dateRange.split('–');
  // He left one job for the next, so in a year they share, this one ends where that one begins.
  const next = roles.map(r => Number(r.dateRange.slice(0, 4))).filter(y => y > Number(a));
  return [Number(a), b === 'Now' ? NOW : Math.min(Number(b) + 1, ...next)] as const;
};
const idOf = (r: Role) => r.company.toLowerCase().replace(/[^a-z]+/g, '-');
const YEARS = Array.from({ length: END - FIRST }, (_, i) => FIRST + i);

const jump = (selector: string) => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const to = document.querySelector<HTMLElement>(selector);
  to?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  to?.focus({ preventScroll: true });
};

/** Every job, to scale, and a line for each essay under them. Pressing one goes to it. */
function Career() {
  const [on, setOn] = useState(0);
  return (
    <figure>
    <div className="relative pt-8">
      {YEARS.map(y => (
        <span key={y} aria-hidden="true" className="absolute inset-y-0 border-l border-foreground/12 text-[12px] leading-none text-muted-foreground tabular-nums" style={{ left: place(y) }}>
          <span className={`absolute top-0 left-1.5 ${(y - FIRST) % 2 ? 'max-lg:hidden' : ''} ${(y - FIRST) % 4 ? 'max-sm:hidden' : ''}`}>{y}</span>
        </span>
      ))}
      <ol className="relative flex flex-col gap-2.5 pb-3 md:gap-3">
        {[...roles].reverse().map((r, k) => {
          const i = roles.length - 1 - k;
          const [a, b] = span(r);
          // The later ones have their room on the left.
          const late = a >= 2019;
          return (
            <li key={r.company}>
              <button type="button" onClick={() => jump(`#${idOf(r)}`)} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onPointerLeave={() => setOn(0)} onBlur={() => setOn(0)} aria-label={`${r.company}, ${r.role}, ${r.dateRange}`} className="group relative block h-11 w-full cursor-pointer text-left md:h-[52px]">
                <span className={`${styles.bar} absolute inset-y-0 border border-(--pen)/60`} style={{ left: place(a), width: `${((b - a) / (END - FIRST)) * 100}%`, animationDelay: `${k * 70}ms` }}>
                  <HatchField hatch="diagonal" className="size-full" />
                  <i aria-hidden="true" className={`absolute inset-0 bg-(--stock) transition-opacity duration-200 ${on === i ? '' : 'opacity-0'}`} />
                </span>
                <span className={`absolute inset-y-0 flex flex-col justify-center px-2.5 leading-tight whitespace-nowrap md:px-3.5 ${late ? 'items-end' : ''}`} style={late ? { right: `calc(100% - ${place(a)})` } : { left: place(b) }}>
                  <span className={`${serif} [white-space:nowrap]! text-[0.9375rem] decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline sm:text-[1.0625rem] md:text-[1.375rem]`}>{r.company}</span>
                  <span className="text-[12px] text-muted-foreground md:text-[14px]">{r.role}</span>
                </span>
              </button>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={() => jump('[data-part="talks"]')} aria-label="Unknown Arts, a line for every essay since 2022" className="group relative block h-11 w-full cursor-pointer md:h-[52px]">
            {everyEssay.map(e => <i key={e.slug} className="absolute inset-y-0 w-px bg-(--pen)" style={{ left: place(Number(e.date.slice(0, 4)) + through(e.date)) }} />)}
            <span className="absolute inset-y-0 flex flex-col items-end justify-center px-2.5 leading-tight whitespace-nowrap md:px-3.5" style={{ right: `calc(100% - ${place(2022.05)})` }}>
              <span className={`${serif} [white-space:nowrap]! text-[0.9375rem] decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline sm:text-[1.0625rem] md:text-[1.375rem]`}>Unknown Arts</span>
              <span className="text-[12px] text-muted-foreground md:text-[14px]">A line for every essay</span>
            </span>
          </button>
        </li>
      </ol>
    </div>
    <Caption>{roles[on].company}, {roles[on].dateRange}</Caption>
    </figure>
  );
}

/** One job on the line: when, where and as what, what it was, then its case studies. The one he has now is filled in. */
function Job({ role }: { role: Role }) {
  const shown = (role.projects ?? []).flatMap(slug => work.filter(w => w.slug === slug));
  return (
    <li id={idOf(role)} tabIndex={-1} className="group/job relative scroll-mt-28 pb-16 pl-8 outline-none last:pb-0 md:pb-20 md:pl-12">
      {/* To the next one, so the line stops at the last. */}
      <i aria-hidden="true" className="absolute top-[17px] -bottom-1 left-[6px] w-px bg-foreground/20 group-last/job:hidden" />
      <i aria-hidden="true" className={`absolute top-1 left-0 size-[13px] border border-(--pen) ${role.dateRange.endsWith('Now') ? 'bg-(--stock)' : 'bg-background'}`} />
      <p className="text-[15px] leading-snug text-muted-foreground tabular-nums">{role.dateRange}</p>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
        <h2 className={`${serif} text-[1.75rem] leading-[1.12] tracking-[-0.015em] md:text-[2rem]`}><a href={role.url} target="_blank" rel="noopener noreferrer" className={nameLink}>{role.company}</a></h2>
        <span className="text-[16px] text-muted-foreground">{role.role}</span>
      </div>
      <p className="mt-4 text-[17px] leading-relaxed text-pretty">{role.summary}</p>
      {shown.length > 0 && (
        <ul className="mt-8 grid gap-x-9 gap-y-12 sm:grid-cols-2">
          {shown.map(w => (
            <li key={w.slug}>
              <Link to={w.to} className="group block">
                <WorkCard of={w.slug} />
                <span className={`${serif} mt-6 block text-[1.125rem] leading-[1.3] text-pretty md:text-[1.0625rem]`}><span className={nameLink}>{caseStudies[w.slug].title}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

const talks = [{ title: 'Unknown Arts newsletter', sub: '200+ essays · 7,700+ subscribers · 800k views', href: social.newsletter, image: banner, alt: 'Unknown Arts collage: a figure on a mountain ridge pointing toward a bird in flight' }, ...features];

/** The column everything under the drawing is read in. */
const column = 'mx-auto w-full max-w-[calc(52rem+3rem)] px-6';

export default function Work() {
  return (
    <Site in="work">
      <div className={`${wide} pt-(--section)`}>
        <h1 className={`${statement} [text-box:trim-start_cap_alphabetic] -ml-[0.03em] text-[3.25rem] leading-[1.05] md:text-[clamp(4rem,6.6vw,6rem)]`}>Work</h1>
        <p className={`${serif} mt-3 text-[1.375rem] leading-tight text-balance italic md:mt-4 md:text-[1.75rem]`}>14+ years moving between strategy, design, and code.</p>
      </div>
      <div className={`${wide} mt-14 md:mt-20`}><Career /></div>
      <div className={`${column} mt-24 md:mt-32`}>
        <div className="relative">
          <ol>{roles.map(r => <Job key={r.company} role={r} />)}</ol>
        </div>
      </div>
      <section data-part="talks" className={`${column} mt-24 scroll-mt-28 md:mt-32`}>
        <h2 className={`${statement} text-[2rem] leading-[1.08] md:text-[2.75rem]`}>Writing and talks</h2>
        <ul className="mt-8 border-b border-foreground/20 md:mt-10">{talks.map(t => <li key={t.title} className="border-t border-foreground/20"><MediaRow {...t} /></li>)}</ul>
      </section>
      <Passage of="course" />
    </Site>
  );
}
