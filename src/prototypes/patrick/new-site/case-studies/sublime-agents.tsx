/** @studio-id jkw8majc6sbh60ya */
import { CaseStudyPage, Slide, slideCopy } from '@/systems/uads/components/case-study';
import { Site } from '../_components/site';
import { caseStudies } from '../_data/case-studies';
import { decks } from '../_data/decks';

// The AI agent case study as it's published: the same words, order and demos.
const { title, caseStudy } = caseStudies['sublime-agents'];
const slide = (id: string) => slideCopy(caseStudy.slides, id);
const { product, hero, demos } = decks['sublime-agents'];

export default function SublimeAgents() {
  return (
    <Site in="work">
      <CaseStudyPage title={title} caseStudy={caseStudy} product={product} hero={hero}>
        <Slide {...slide('problem')}>{demos.problem}</Slide>
        <Slide {...slide('bet')}>{demos.bet}</Slide>
        <Slide {...slide('handoff')}>{demos.handoff}</Slide>
        <Slide {...slide('evidence')}>{demos.evidence}</Slide>
        <Slide {...slide('limits')}>{demos.limits}</Slide>
        <Slide {...slide('outcome')}>{demos.outcome}</Slide>
      </CaseStudyPage>
    </Site>
  );
}
