/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
import { CaseStudyStrip } from '@/systems/uads/components/case-study';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { Section, wide } from '@/systems/uads/components/section';
import { body, link, listed, small } from '@/systems/uads/components/type';
import { overviews, roles } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { decks, framesOf } from './_data/decks';
import { work } from './_data/site';
import { Site } from './_components/site';

// Work is the page a shared link most often opens, for someone deciding in a few minutes how he works. So it is the work: each case
// study as a strip of its product at work, its hero first and each point's demo after it, to scroll along or open as a show and step
// through, so its quality comes across without reading the whole case study. The career behind them follows as a ledger, a line a job. Home draws that career to scale, and Writing
// and Home have the essays and talks, so they aren't repeated here.

export default function Work() {
  return (
    <Site in="work">
      <div className={wide}><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div>
      {work.map(w => (
        <CaseStudyStrip
          key={w.slug}
          id={w.slug}
          title={caseStudies[w.slug].title}
          caseStudy={caseStudies[w.slug].caseStudy}
          product={decks[w.slug].product}
          frames={framesOf(w.slug)}
          more={<Link to={w.to} className={`${link} shrink-0 text-[14px]`}>Read the case study</Link>}
        />
      ))}
      <Section part="career" title="Career" hatch="diagonal">
        <ol className={`${wide} mt-(--section)`}>
          {roles.map(r => (
            <li key={r.company} className="grid gap-x-10 gap-y-1 border-t border-(--line) py-5 last:border-b md:grid-cols-12 md:py-6">
              <p className={`${small} md:col-span-2 md:pt-1`}>{r.dateRange}</p>
              <div className="md:col-span-4">
                <h3 className={listed}>{r.company}</h3>
                <p className={`${small} mt-1`}>{r.role}</p>
              </div>
              <p className={`${body} mt-2 md:col-span-6 md:mt-0 md:pt-1`}>{overviews[r.company]}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Passage of="compass" />
    </Site>
  );
}
