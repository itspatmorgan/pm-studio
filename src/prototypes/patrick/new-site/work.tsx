/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
import { MediaRow } from '@/systems/uads/components/media-card';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { Section, wide } from '@/systems/uads/components/section';
import { social } from '@/systems/uads/components/site-shell';
import { body, listed, name, rowLink, small } from '@/systems/uads/components/type';
import { WorkCard } from '@/systems/uads/components/work-card';
import { roles, snapshots } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { features, work } from './_data/site';
import { Site } from './_components/site';
import banner from './assets/unknown-arts.webp';

// Work is the page a shared link most often opens, for someone deciding in a couple of minutes how he works. So it leads with the
// proof: the case studies, the real product at work, each with the one result it's worth reading for. The career behind them follows
// as a ledger, a line a job, since Home draws it to scale; then the writing and talks. Its type is the system's, two faces and two
// tones: Newsreader in ink names things, and Geist in the muted tone says where, when and what came of it.

type Study = (typeof work)[number];

/** A case study: its product, then where and when, its name, and what came of it. The whole card is the link. */
function Study({ of, lead = false }: { of: Study; lead?: boolean }) {
  const { title, caseStudy } = caseStudies[of.slug];
  const words = (
    <>
      <p className={small}>{caseStudy.company.name} · {caseStudy.brief.when.replace(' to now', '–Now')}</p>
      <h3 className={`${lead ? name : listed} ${rowLink} mt-2`}>{title}</h3>
      <p className={`${body} mt-2`}>{caseStudy.brief.outcome}</p>
    </>
  );
  return (
    <Link to={of.to} className={lead ? 'group grid gap-x-10 gap-y-6 md:grid-cols-12 md:items-end' : 'group block'}>
      <div className={lead ? 'md:col-span-8' : ''}><WorkCard of={of.slug} /></div>
      <div className={lead ? 'md:col-span-4' : 'mt-5'}>{words}</div>
    </Link>
  );
}

const talks = [{ title: 'Unknown Arts newsletter', sub: '200+ essays · 7,700+ subscribers · 800k views', href: social.newsletter, image: banner, alt: 'Unknown Arts collage: a figure on a mountain ridge pointing toward a bird in flight' }, ...features];

export default function Work() {
  const [first, ...rest] = work;
  return (
    <Site in="work">
      <div className={wide}><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div>
      <div data-part="case-studies" className={wide}>
        <Study of={first} lead />
        <ul className="mt-16 grid gap-x-10 gap-y-14 md:mt-20 md:grid-cols-3">
          {rest.map(w => <li key={w.slug}><Study of={w} /></li>)}
        </ul>
      </div>
      <Section part="career" title="Career" hatch="diagonal">
        <ol className={`${wide} mt-(--section)`}>
          {roles.map(r => (
            <li key={r.company} className="grid gap-x-10 gap-y-1 border-t border-(--line) py-5 last:border-b md:grid-cols-12 md:py-6">
              <p className={`${small} md:col-span-2 md:pt-1`}>{r.dateRange}</p>
              <div className="md:col-span-4">
                <h3 className={listed}>{r.company}</h3>
                <p className={`${small} mt-1`}>{r.role}</p>
              </div>
              <p className={`${body} mt-2 md:col-span-6 md:mt-0 md:pt-1`}>{snapshots[r.company]?.note}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section part="talks" title="Writing and talks" hatch="ruled">
        <div className={`${wide} mt-(--section)`}>
          <ul className="border-b border-(--line)">{talks.map(t => <li key={t.title} className="border-t border-(--line)"><MediaRow {...t} /></li>)}</ul>
        </div>
      </Section>
      <Passage of="compass" />
    </Site>
  );
}
