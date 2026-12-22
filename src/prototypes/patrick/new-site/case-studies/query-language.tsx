/** @studio-id ah285hcejnk2vdc6 */
import { CaseStudyPage, Quote, Slide, slideCopy } from '@/systems/uads/components/case-study';
import { Site } from '../_components/site';
import { caseStudies } from '../_data/case-studies';
import { decks } from '../_data/decks';

// The query builder case study as it's published: the same words, order and demos.
const { title, caseStudy } = caseStudies['query-language'];
const slide = (id: string) => slideCopy(caseStudy.slides, id);
const { hero, demos } = decks['query-language'];

export default function QueryLanguage() {
  return (
    <Site in="work">
      <CaseStudyPage title={title} caseStudy={caseStudy} hero={hero}>
        <Slide {...slide('problem')}>{demos.problem}</Slide>
        <Slide {...slide('insight')}>{demos.insight}</Slide>
        <Slide {...slide('explore')}>{demos.explore}</Slide>
        <Slide {...slide('filtering')}>{demos.filtering}</Slide>
        <Slide {...slide('relationships')}>{demos.relationships}</Slide>
        <Slide {...slide('outcome')}>
          {demos.outcome}
          <Quote by="Genesis, shared by JupiterOne’s CRO">“The real gap between them and J1 is around ease of use… We really like the query builder for that exact reason.”</Quote>
        </Slide>
        <Slide {...slide('today')}>{demos.today}</Slide>
      </CaseStudyPage>
    </Site>
  );
}
