/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
import { button } from '@/systems/uads/components/button';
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

// Work is the page a shared link most often opens, for someone deciding in a few minutes how he works. Each case study is a row of its
// slides under a title block naming the company, as Home opens each part: what it is, then the product at work a point at a time,
// to scroll along or open as a show, so its quality comes across without leaving the page. Then the career behind them, a line a
// job, since Home draws it to scale. Writing and Home have the essays and talks.

export default function Work() {
  return (
    <Site in="work">
      <div className={wide}><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div>
      {work.map(w => {
        const { title, caseStudy } = caseStudies[w.slug];
        return (
          <CaseStudyRow
            key={w.slug}
            id={w.slug}
            title={title}
            caseStudy={caseStudy}
            product={decks[w.slug].product}
            frames={framesOf(w.slug)}
            more={<Link to={w.to} className={button()}>Read the case study</Link>}
          />
        );
      })}
      <section data-part="career" className="mt-(--section)">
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
