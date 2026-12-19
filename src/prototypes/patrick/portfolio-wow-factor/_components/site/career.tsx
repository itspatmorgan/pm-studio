import { useState } from 'react';
import { Link } from '@module/prototypes';
import banner from '../../assets/unknown-arts/banner.webp';
import { social } from '@/systems/website/components/site-shell';
import { serif } from '../book';
import { features, work } from '../content';
import { COLUMNS, nameLink, Out, Section } from '../grid';
import { everyEssay } from '../stage/essays';
import { Field } from '../stage/hatch';
import { through } from '../stage/scenes';
import { roles, toolkit, type Role } from './career-data';
import { Card, statement } from './home';
import { wide } from './shell';
import styles from './site.module.css';

// The Work page itspatmorgan.com has, in the same order and words: a career timeline with the case studies under the job they came from,
// then writing and talks, then the toolkit. What's new is that the timeline is drawn to scale. It opens the page as a way in to any job,
// and every job under it carries its own piece of the same line.

const FIRST = 2012;
const END = 2027;
const NOW = 2026.97;
const place = (y: number) => `${((y - FIRST) / (END - FIRST)) * 100}%`;
const span = ({ dateRange }: Role) => {
  const [a, b] = dateRange.split('–');
  return [Number(a), b === 'Now' ? NOW : Number(b) + 1] as const;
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
function Timeline() {
  const [on, setOn] = useState(0);
  return (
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
                  <Field hatch="diagonal" className="size-full" />
                  <i aria-hidden="true" className={`absolute inset-0 bg-(--brand-stock) transition-opacity duration-200 ${on === i ? '' : 'opacity-0'}`} />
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
  );
}

function Job({ role }: { role: Role }) {
  const [a, b] = span(role);
  const shown = (role.projects ?? []).flatMap(slug => work.filter(w => w.slug === slug));
  return (
    <article id={idOf(role)} tabIndex={-1} className="scroll-mt-24 outline-none">
      {/* Its own piece of the line at the top of the page. */}
      <div aria-hidden="true" className="relative h-2.5 border-b border-foreground/20">
        <i className="absolute inset-y-0 bg-(--brand-stock)" style={{ left: place(a), width: `${((b - a) / (END - FIRST)) * 100}%` }} />
      </div>
      <div className={`${COLUMNS} pt-6 md:pt-7`}>
        <div className="md:col-span-4">
          <p className="text-[15px] text-muted-foreground tabular-nums">{role.dateRange}</p>
          <h3 className={`${serif} mt-2 text-[1.75rem] leading-[1.12] tracking-[-0.015em] md:text-[2rem]`}><a href={role.url} target="_blank" rel="noopener noreferrer" className={nameLink}>{role.company}</a></h3>
          <p className="mt-2 text-[16px]">{role.role}</p>
        </div>
        <div className="md:col-span-8">
          <p className="max-w-[62ch] text-[17px] leading-relaxed text-pretty md:pt-8">{role.summary}</p>
          {shown.length > 0 && (
            <ul className="mt-9 grid gap-x-9 gap-y-12 sm:grid-cols-2">
              {shown.map(w => {
                const inside = (
                  <>
                    <Card slug={w.slug} />
                    <p className={`${serif} mt-6 text-[1.3125rem] leading-[1.2] text-balance`}><span className={nameLink}>{w.title}</span></p>
                  </>
                );
                return <li key={w.slug}>{w.slug === 'sublime-agents' ? <Link to="site/case-study" className="group block">{inside}</Link> : <a href={`https://itspatmorgan.com/work/${w.slug}`} className="group block">{inside}</a>}</li>;
              })}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}

const talks = [{ title: 'Unknown Arts newsletter', sub: `${everyEssay.length} essays · 7,700+ subscribers · 800k views`, href: social.newsletter, image: banner, alt: 'Unknown Arts collage: a figure on a mountain ridge pointing toward a bird in flight' }, ...features];

/** A cover, or its name if the picture can't be had. */
function Cover({ image, alt, title }: { image: string; alt: string; title: string }) {
  const [gone, setGone] = useState(false);
  return (
    <span className="relative grid aspect-video place-items-center overflow-hidden border border-foreground/20">
      {gone ? <span className={`${serif} text-[1.25rem] text-muted-foreground`}>{title}</span> : <img src={image} alt={alt} loading="lazy" onError={() => setGone(true)} className="absolute inset-0 size-full object-cover" />}
    </span>
  );
}

export function Work() {
  return (
    <>
      <div className={`${wide} pt-10 md:pt-14`}>
        <h1 className={`${statement} -ml-[0.03em] text-[3.25rem] leading-[1.05] md:text-[clamp(4rem,6.6vw,6rem)]`}>Work</h1>
        <p className={`${serif} mt-3 text-[1.375rem] leading-tight text-balance italic md:mt-4 md:text-[1.75rem]`}>14+ years moving between strategy, design, and code.</p>
      </div>
      <div className="[--brand-section:3rem]">
        <Section part="career" title="Career" hatch="diagonal">
          <div className={`${wide} mt-10 md:mt-12`}><Timeline /></div>
        </Section>
      </div>
      <div className={`${wide} mt-(--brand-section) space-y-16 md:space-y-24`}>
        {roles.map(r => <Job key={r.company} role={r} />)}
      </div>
      <Section part="talks" title="Writing and talks" hatch="ruled">
        <ul className={`${wide} mt-(--brand-section) grid gap-x-9 gap-y-14 sm:grid-cols-2`}>
          {talks.map(t => (
            <li key={t.title}>
              <a href={t.href} target="_blank" rel="noopener noreferrer" className="group block">
                <Cover image={t.image} alt={t.alt} title={t.title} />
                <span className={`${serif} mt-5 flex items-center gap-2 text-[1.5rem] leading-[1.15]`}><span className={nameLink}>{t.title}</span><Out size={18} className="text-muted-foreground" /></span>
                <span className="mt-2 block text-[15px] text-muted-foreground">{t.sub}</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <Section part="toolkit" title="Toolkit" hatch="grid">
        <dl className={`${wide} mt-(--brand-section)`}>
          {toolkit.map(t => (
            <div key={t.label} className={`${COLUMNS} gap-y-2! border-t border-foreground/20 py-5 last:border-b`}>
              <dt className={`${serif} text-[1.375rem] leading-tight md:col-span-4`}>{t.label}</dt>
              <dd className="text-[16px] leading-relaxed text-pretty text-muted-foreground md:col-span-8">{t.skills.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
