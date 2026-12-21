/** @studio-id z4g12scqm7cgxrds */
import { CaseStudyPage, Slide, slideCopy } from '@/systems/paper/components/case-study';
import { AgentFlow, Dashboards, HeroBotSignals, Kits, RuleEditor, SignalChain, ThreePieces } from '@/systems/paper/components/expansion';
import { Site } from '../_components/site';
import { caseStudies } from '../_data/case-studies';

// The bot defense case study as it's published: the same words, order and demos.
const { title, caseStudy } = caseStudies.expansion;
const slide = (id: string) => slideCopy(caseStudy.slides, id);

export default function Expansion() {
  return (
    <Site in="work">
      <CaseStudyPage title={title} caseStudy={caseStudy} product="xp" hero={<HeroBotSignals />}>
        <Slide {...slide('problem')}><RuleEditor /></Slide>
        <Slide {...slide('bet')}><ThreePieces /></Slide>
        <Slide {...slide('mapping')}><AgentFlow /></Slide>
        <Slide {...slide('response')}><SignalChain /></Slide>
        <Slide {...slide('monitoring')}><Dashboards /></Slide>
        <Slide {...slide('outcome')}><Kits /></Slide>
      </CaseStudyPage>
    </Site>
  );
}
