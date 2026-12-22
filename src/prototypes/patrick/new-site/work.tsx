/** @studio-id t8xta0xmfn90ds57 */
import { CaseStudyRow } from '@/systems/uads/components/case-study';
import { Block } from '@/systems/uads/components/hatch';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { COLUMNS, wide } from '@/systems/uads/components/section';
import { body, listed, small } from '@/systems/uads/components/type';
import { overviews, roles } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { decks, framesOf } from './_data/decks';
import { work } from './_data/site';
import { Site } from './_components/site';

// Work is the page a shared link most often opens, for someone deciding in a few minutes how he works. Each company opens with a title
// block, as Home opens each part, and each case study made there is a row of its slides under it: what it is, then the product at work a point at a time,
// to scroll along or open as a show, so its quality comes across without leaving the page. Then the career behind them, a ledger with a row
// a job, since Home draws it to scale. Writing and Home have the essays and talks.

/** Where each case study was made: Design Studio is the tool he built for Sublime's product team, so it's Sublime's second. */
const employers: { at: string; studies: (typeof work)[number]['slug'][]; /** How much larger its mark is set than a square one. */ mark?: number }[] = [
  { at: 'Sublime Security', studies: ['sublime-agents', 'design-studio'], mark: 1.25 },
  { at: 'JupiterOne', studies: ['query-language'] },
  { at: 'Signal Sciences / Fastly', studies: ['expansion'] },
];

export default function Work() {
  return (
    <Site in="work">
      <div className={wide}><PageTitle title="Work">14+ years moving between design, code, and strategy.</PageTitle></div>
      {employers.map(e => {
        const role = roles.find(r => r.company === e.at)!;
        const { company } = caseStudies[e.studies[0]].caseStudy;
        return (
          <section key={e.at} data-part={e.studies[0]} className="not-first-of-type:mt-(--section)">
            <Block
              as="h2"
              hatch="diagonal"
              title={
                <>
                  {/* Each mark sits centred in its square with room around it, so the square is set a little taller than the capitals and centred on
                      them; a mark much wider than it is tall is set up a step, so the marks look one size. */}
                  <img src={company.logo} width={64} height={64} alt="" style={{ scale: e.mark }} className="mr-[0.4em] inline-block size-[0.9em] align-[-0.1em] invert dark:invert-0" />
                  {company.name}
                </>
              }
              // Its dates are in the career below.
              side={<span className="max-md:hidden">{role.role}</span>}
            />
            {e.studies.map(slug => {
              const { title, caseStudy } = caseStudies[slug];
              return (
                <CaseStudyRow
                  key={slug}
                  id={slug}
                  title={title}
                  caseStudy={caseStudy}
                  product={decks[slug].product}
                  frames={framesOf(slug)}
                />
              );
            })}
          </section>
        );
      })}
      <section data-part="career" className="mt-(--section)">
        <Block as="h2" hatch="plumes" title="Career" side="2012 – now" />
        {/* A ledger: when, where and as what, and what it was. The last is held to two even lines, as the name and role are, so every row
            is one height and reads straight across. */}
        <ol className={`${wide} mt-(--opening)`}>
          {roles.map(r => (
            <li key={r.company} className={`${COLUMNS} items-baseline gap-y-2.5! border-t border-(--line) py-7 last:border-b`}>
              <p className={`${small} whitespace-nowrap md:col-span-2`}>{r.dateRange}</p>
              <div className="md:col-span-4">
                <h3 className={listed}>{r.company}</h3>
                <p className={`${small} mt-1`}>{r.role}</p>
              </div>
              <p className={`${body} max-w-[30.5rem] text-balance! md:col-span-6`}>{overviews[r.company]}</p>
            </li>
          ))}
        </ol>
      </section>
      <Passage of="compass" />
    </Site>
  );
}
