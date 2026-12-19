/** @studio-id jkw8majc6sbh60ya */
import { CaseStudyPage, Slide, slideCopy } from '@/systems/paper/components/case-study';
import { AdeJobs, AutoAccepted, AutomationConfig, HeroRule, JobReview, MessageDetail } from '@/systems/paper/components/sublime';
import { agentCase } from './_data/agent-case';
import { Site } from './_components/site';

// The AI agent case study as it's published: the same words, order and demos.
const slide = (id: string) => slideCopy(agentCase.caseStudy.slides, id);

export default function CaseStudy() {
  return (
    <Site in="work">
      <CaseStudyPage title={agentCase.title} caseStudy={agentCase.caseStudy} product="sb" hero={<HeroRule />}>
        <Slide {...slide('problem')}><MessageDetail variant="gap" /></Slide>
        <Slide {...slide('bet')}><JobReview /></Slide>
        <Slide {...slide('handoff')}><MessageDetail variant="handoff" /></Slide>
        <Slide {...slide('evidence')}><AutoAccepted /></Slide>
        <Slide {...slide('limits')}><AutomationConfig /></Slide>
        <Slide {...slide('outcome')}><AdeJobs /></Slide>
      </CaseStudyPage>
    </Site>
  );
}
