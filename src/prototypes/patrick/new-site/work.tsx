/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
import { MediaRow } from '@/systems/uads/components/media-card';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { social } from '@/systems/uads/components/site-shell';
import { body, heading, listed, name, rowLink, small } from '@/systems/uads/components/type';
import { WorkCard } from '@/systems/uads/components/work-card';
import { roles, type Role } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { features, work } from './_data/site';
import { Site } from './_components/site';
import banner from './assets/unknown-arts.webp';

// Work, as itspatmorgan.com/work has it: one column down a line, each job with its case studies under it, then writing and talks in rows.
// The same career drawn to scale is on Home. Its type is the system's, two faces and two tones: Newsreader in ink names things (a job,
// a case study, a talk), and Geist in the muted tone says when, as what, and what it was. A case study's or a talk's name is underlined
// under the pointer, since the whole card or row is the link.

const idOf = (r: Role) => r.company.toLowerCase().replace(/[^a-z]+/g, '-');

/** One job on the line: when and as what, where, what it was, then its case studies. The one he has now is filled in. */
function Job({ role }: { role: Role }) {
  const shown = (role.projects ?? []).flatMap(slug => work.filter(w => w.slug === slug));
  return (
    <li id={idOf(role)} tabIndex={-1} className="group/job relative scroll-mt-28 pb-16 pl-8 outline-none last:pb-0 md:pb-20 md:pl-12">
      {/* To the next one, so the line stops at the last. */}
      <i aria-hidden="true" className="absolute top-[17px] -bottom-1 left-[6px] w-px bg-(--line) group-last/job:hidden" />
      <i aria-hidden="true" className={`absolute top-1 left-0 size-[13px] border border-(--pen) ${role.dateRange.endsWith('Now') ? 'bg-(--stock)' : 'bg-background'}`} />
      <p className={small}>{role.dateRange} · {role.role}</p>
      <h2 className={`${name} mt-2.5`}>{role.company}</h2>
      <p className={`${body} mt-3 max-w-[62ch]`}>{role.summary}</p>
      {shown.length > 0 && (
        <ul className="mt-8 grid gap-x-9 gap-y-12 sm:grid-cols-2">
          {shown.map(w => (
            <li key={w.slug}>
              <Link to={w.to} className="group block">
                <WorkCard of={w.slug} />
                <span className={`${listed} ${rowLink} mt-5 block`}>{caseStudies[w.slug].title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

const talks = [{ title: 'Unknown Arts newsletter', sub: '200+ essays · 7,700+ subscribers · 800k views', href: social.newsletter, image: banner, alt: 'Unknown Arts collage: a figure on a mountain ridge pointing toward a bird in flight' }, ...features];

/** The column the whole page is read in. */
const column = 'mx-auto w-full max-w-[calc(52rem+3rem)] px-6';

export default function Work() {
  return (
    <Site in="work">
      <div className={column}><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div>
      <div className={column}>
        <div className="relative">
          <ol>{roles.map(r => <Job key={r.company} role={r} />)}</ol>
        </div>
      </div>
      <section data-part="talks" className={`${column} mt-(--section) scroll-mt-28`}>
        <h2 className={heading}>Writing and talks</h2>
        <ul className="mt-8 border-b border-(--line) md:mt-10">{talks.map(t => <li key={t.title} className="border-t border-(--line)"><MediaRow {...t} /></li>)}</ul>
      </section>
      <Passage of="compass" />
    </Site>
  );
}
