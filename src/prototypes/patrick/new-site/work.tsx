/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
import { button } from '@/systems/uads/components/button';
import { CaseStudyFigure } from '@/systems/uads/components/case-study';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { COLUMNS, Item, Section, wide } from '@/systems/uads/components/section';
import { body, link, listed, small } from '@/systems/uads/components/type';
import { overviews, roles } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { decks, framesOf } from './_data/decks';
import { work } from './_data/site';
import { Site } from './_components/site';

// Work is the page a shared link most often opens, for someone deciding in a few minutes how he works. It's built as Home is: a title
// block for each part, and in it each thing named on the left before it's shown on the right. Each case study is its product at work,
// the hero large and each point's demo in a row under it, to scroll along or step through as a show, so its quality comes across
// without reading it. Then the career behind them, a line a job, since Home draws it to scale. Writing and Home have the essays and talks.

export default function Work() {
  return (
    <Site in="work">
      <div className={wide}><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div>
      <Section part="case-studies" title="Case studies" hatch="diagonal">
        {/* Each has its product at work, so they stand further apart than things in a part usually do. */}
        <div className="[--item:var(--apart)]">
          {work.map((w, i) => {
            const { title, caseStudy } = caseStudies[w.slug];
            const more = <Link to={w.to} className={`${link} shrink-0 text-[14px]`}>Read the case study</Link>;
            return (
              <Item
                key={w.slug}
                first={i === 0}
                name={title}
                action={
                  <>
                    <p className={small}>{caseStudy.company.name} · {caseStudy.brief.when.replace(' to now', '–now')}<br />{caseStudy.brief.role}</p>
                    <Link to={w.to} className={`${button()} mt-6`}>Read the case study</Link>
                  </>
                }
                figure={<CaseStudyFigure title={title} product={decks[w.slug].product} frames={framesOf(w.slug)} more={more} />}
              >
                {caseStudy.subline}
              </Item>
            );
          })}
        </div>
      </Section>
      <Section part="career" title="Career" hatch="plumes">
        <ol className={`${wide} mt-(--section)`}>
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
      </Section>
      <Passage of="compass" />
    </Site>
  );
}
