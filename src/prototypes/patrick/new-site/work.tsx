/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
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
import banner from './assets/unknown-arts.webp';

// Work, as itspatmorgan.com/work has it: one column down a line, each job with its case studies under it, then writing and talks in rows.
// The same career drawn to scale is on Home.

const idOf = (r: Role) => r.company.toLowerCase().replace(/[^a-z]+/g, '-');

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
