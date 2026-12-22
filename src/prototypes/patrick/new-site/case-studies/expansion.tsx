/** @studio-id z4g12scqm7cgxrds */
import { CaseStudyPage, Slide, slideCopy } from '@/systems/uads/components/case-study';
import { Site } from '../_components/site';
import { caseStudies } from '../_data/case-studies';
import { decks } from '../_data/decks';

// The bot defense case study as it's published: the same words, order and demos.
const { title, caseStudy } = caseStudies.expansion;
const slide = (id: string) => slideCopy(caseStudy.slides, id);
const { product, hero, demos } = decks.expansion;

export default function Expansion() {
  return (
    <Site in="work">
      <CaseStudyPage title={title} caseStudy={caseStudy} product={product} hero={hero}>
        <Slide {...slide('problem')}>{demos.problem}</Slide>
        <Slide {...slide('bet')}>{demos.bet}</Slide>
        <Slide {...slide('mapping')}>{demos.mapping}</Slide>
        <Slide {...slide('response')}>{demos.response}</Slide>
        <Slide {...slide('monitoring')}>{demos.monitoring}</Slide>
        <Slide {...slide('outcome')}>{demos.outcome}</Slide>
      </CaseStudyPage>
    </Site>
  );
}
