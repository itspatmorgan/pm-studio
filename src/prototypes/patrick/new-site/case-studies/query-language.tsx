/** @studio-id ah285hcejnk2vdc6 */
import { CaseStudyPage, Quote, Slide, slideCopy } from '@/systems/paper/components/case-study';
import { DaysSaved, FigmaFlow, QueryBuilderDemo, QueryNaturalLanguage, QuerySearchBlank, QuerySentence } from '@/systems/paper/components/query-builder';
import { Site } from '../_components/site';
import { caseStudies } from '../_data/case-studies';

// The query builder case study as it's published: the same words, order and demos.
const { title, caseStudy } = caseStudies['query-language'];
const slide = (id: string) => slideCopy(caseStudy.slides, id);

export default function QueryLanguage() {
  return (
    <Site in="work">
      <CaseStudyPage title={title} caseStudy={caseStudy} hero={<QueryBuilderDemo />}>
        <Slide {...slide('problem')}><QuerySearchBlank /></Slide>
        <Slide {...slide('insight')}><QuerySentence /></Slide>
        <Slide {...slide('explore')}><FigmaFlow sequence="select" /></Slide>
        <Slide {...slide('filtering')}><FigmaFlow sequence="filter" /></Slide>
        <Slide {...slide('relationships')}><FigmaFlow sequence="direction" /></Slide>
        <Slide {...slide('outcome')}>
          <DaysSaved />
          <Quote by="Genesis, shared by JupiterOne’s CRO">“The real gap between them and J1 is around ease of use… We really like the query builder for that exact reason.”</Quote>
        </Slide>
        <Slide {...slide('today')}><QueryNaturalLanguage /></Slide>
      </CaseStudyPage>
    </Site>
  );
}
