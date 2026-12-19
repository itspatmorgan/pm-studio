/** @studio-id h21jwpb3r55r27wh */
import { CaseStudyPage, Slide, slideCopy } from '@/systems/website/components/case-study';
import { AdeJobs, AutoAccepted, AutomationConfig, HeroRule, JobReview, MessageDetail } from '@/systems/website/components/sublime';
import { agentCase } from '../_components/site/case';
import { Site } from '../_components/site/shell';
import styles from '../_components/site/site.module.css';

// The AI agent case study as it's published: the same words, order and demos, set in the new style.
const slide = (id: string) => slideCopy(agentCase.caseStudy.slides, id);

export default function CaseStudy() {
  return (
    <Site current="work">
      <div className={styles.study}>
        <CaseStudyPage title={agentCase.title} caseStudy={agentCase.caseStudy} product="sb" hero={<HeroRule />}>
          <Slide {...slide('problem')}><MessageDetail variant="gap" /></Slide>
          <Slide {...slide('bet')}><JobReview /></Slide>
          <Slide {...slide('handoff')}><MessageDetail variant="handoff" /></Slide>
          <Slide {...slide('evidence')}><AutoAccepted /></Slide>
          <Slide {...slide('limits')}><AutomationConfig /></Slide>
          <Slide {...slide('outcome')}><AdeJobs /></Slide>
        </CaseStudyPage>
      </div>
    </Site>
  );
}
