/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
import { CaseStudyRow } from '@/systems/uads/components/case-study';
import { Block } from '@/systems/uads/components/hatch';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { COLUMNS, wide } from '@/systems/uads/components/section';
import { body, link, listed, small } from '@/systems/uads/components/type';
import { overviews, roles } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { decks, framesOf } from './_data/decks';
import { work } from './_data/site';
import { Site } from './_components/site';

// Work is the page a shared link most often opens, for someone deciding in a few minutes how he works. Each company opens with a title
// block, as Home opens each part, and each case study made there is a row of its slides under it: what it is, then the product at work a point at a time,
// to scroll along or open as a show, so its quality comes across without leaving the page. Then the career behind them, a line a
// job, since Home draws it to scale. Writing and Home have the essays and talks.

/** Where each case study was made: Design Studio is the tool he built for Sublime's product team, so it's Sublime's second. */
const employers: { at: string; studies: (typeof work)[number]['slug'][] }[] = [
  { at: 'Sublime Security', studies: ['sublime-agents', 'design-studio'] },
  { at: 'JupiterOne', studies: ['query-language'] },
  { at: 'Signal Sciences / Fastly', studies: ['expansion'] },
];

export default function Work() {
  return (
    <Site in="work">
      <div className={wide}><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div>
      {employers.map(e => {
        const role = roles.find(r => r.company === e.at)!;
        const { company } = caseStudies[e.studies[0]].caseStudy;
        return (
          <section key={e.at} data-part={e.studies[0]} className="not-first-of-type:mt-(--apart)">
            <Block
              as="h2"
              hatch="diagonal"
              title={
                <span className="flex items-center gap-4 lg:gap-5">
                  {/* Each logo draws its mark with its own margin, so each has the same square to sit in, its edge where the words start. */}
                  <span className="grid size-10 shrink-0 place-items-center border border-(--line) bg-background lg:size-12"><img src={company.logo} width={32} height={32} alt="" className="size-7 invert lg:size-8 dark:invert-0" /></span>
                  {company.name}
                </span>
              }
              side={<span className="max-md:hidden">{role.dateRange} · {role.role}</span>}
            />
            {e.studies.map(slug => {
              const w = work.find(x => x.slug === slug)!;
              const { title, caseStudy } = caseStudies[slug];
              return (
                <CaseStudyRow
                  key={slug}
                  id={slug}
                  title={title}
                  caseStudy={caseStudy}
                  product={decks[slug].product}
                  frames={framesOf(slug)}
                  credit={caseStudy.brief.role !== role.role}
                  more={<Link to={w.to} className={link}>Read the full case study</Link>}
                />
              );
            })}
          </section>
        );
      })}
      <section data-part="career" className="mt-(--apart)">
        <Block as="h2" hatch="plumes" title="Career" side="2012–now" />
        <ol className={`${wide} mt-(--opening)`}>
          {roles.map(r => (
            <li key={r.company} className={`${COLUMNS} border-t border-(--line) py-6 last:border-b`}>
              <div className="md:col-span-4">
                <h3 className={listed}>{r.company}</h3>
                <p className={`${small} mt-1.5`}>{r.dateRange} · {r.role}</p>
              </div>
              <p className={`${body} md:col-span-7 md:col-start-5`}>{overviews[r.company]}</p>
            </li>
          ))}
        </ol>
      </section>
      <Passage of="compass" />
    </Site>
  );
}
