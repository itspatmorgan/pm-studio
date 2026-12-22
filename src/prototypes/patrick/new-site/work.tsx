/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
import { CaseStudyGlance } from '@/systems/uads/components/case-study';
import { HeroBotSignals } from '@/systems/uads/components/expansion';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { QueryBuilderDemo } from '@/systems/uads/components/query-builder';
import { Section, wide } from '@/systems/uads/components/section';
import { Workspace } from '@/systems/uads/components/studio-case';
import { HeroRule } from '@/systems/uads/components/sublime';
import { body, link, listed, small } from '@/systems/uads/components/type';
import type { ReactNode } from 'react';
import { overviews, roles } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { work } from './_data/site';
import { Site } from './_components/site';

// Work is the page a shared link most often opens, for someone deciding in a few minutes how he works. So it is the work: each case
// study at a glance, as its own page opens (what, for whom, the brief, the product at work), then its points in order, so the story
// reads without opening it. The career behind them follows as a ledger, a line a job. Home draws that career to scale, and Writing
// and Home have the essays and talks, so they aren't repeated here.

const shown: Record<(typeof work)[number]['slug'], { hero: ReactNode; product?: string }> = {
  'sublime-agents': { hero: <HeroRule />, product: 'sb' },
  'query-language': { hero: <QueryBuilderDemo /> },
  'design-studio': { hero: <Workspace />, product: 'sc' },
  expansion: { hero: <HeroBotSignals />, product: 'xp' },
};

export default function Work() {
  return (
    <Site in="work">
      <div className={wide}><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div>
      {work.map((w, i) => {
        const { title, caseStudy } = caseStudies[w.slug];
        return (
          <section key={w.slug} data-part={w.slug}>
            <CaseStudyGlance
              id={w.slug}
              first={i === 0}
              title={title}
              caseStudy={caseStudy}
              {...shown[w.slug]}
              points={Object.values(caseStudy.slides)}
              more={<Link to={w.to} className={`${link} mt-4 block text-[15px] not-italic`}>Read the case study</Link>}
            />
          </section>
        );
      })}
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
