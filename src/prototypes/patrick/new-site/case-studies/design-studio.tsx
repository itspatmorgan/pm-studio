/** @studio-id qcve2fst5acq0zpy */
import { Link } from '@module/prototypes';
import { button } from '@/systems/paper/components/button';
import { CaseStudyPage, Moments, Quote, Slide, slideCopy, type Moment } from '@/systems/paper/components/case-study';
import { MediaCard } from '@/systems/paper/components/media-card';
import { GalleryGrowth, Handoff, OpenStudio, RulesMap, ScopeCheck, StudioRange, Workspace } from '@/systems/paper/components/studio-case';
import { link, Out } from '@/systems/paper/components/type';
import { GitMergeIcon, HugeiconsIcon, Tick02Icon } from '@/systems/paper/libraries/icons';
import { Site } from '../_components/site';
import { caseStudies } from '../_data/case-studies';
import { features, REPOSITORY } from '../_data/site';
import launch from '../assets/launch-post.jpg';

// The Design Studio case study as it's published: the same words, order and demos. What the live site set as cards (a colleague's post,
// the press, the timeline) is set here as the rest of this site sets them.
const { title, caseStudy } = caseStudies['design-studio'];
const slide = (id: string) => slideCopy(caseStudy.slides, id);

const press = [
  ...features.filter(f => f.title !== 'Design with AI article'),
  { title: 'Design Studio open-source launch', sub: '30k+ views on X and LinkedIn', href: 'https://x.com/itspatmorgan/status/2114742504738443277', image: launch, alt: 'The launch video: a coding agent beside the open-source Design Studio, with the Feedback Inbox handoff canvas open' },
];

const moments: Moment[] = [
  { when: 'Jan 2026', what: 'One folder of screens', note: 'A place to try agent configuration ideas without building a new app each time.' },
  { when: 'Mar 2026', what: 'Opens to the team, and becomes Design Studio', note: 'Each person gets a folder of their own to prototype in, and the name grows past product design.' },
  { when: 'May 2026', what: 'Sublime’s own AI agent connects', note: 'Gimlet, the company’s internal agent, can search it and act in it from Slack.' },
  { when: 'Jun 2026', what: 'The real components arrive', note: 'An agent ported Sublime’s production components one by one, so prototypes look like the product.' },
  { when: 'Jul 2026', what: 'Canvases, and the first end-to-end workflow', note: 'A brief, flows in low fidelity, then high fidelity, side by side on a canvas, with comments right on the design.' },
  { when: 'Aug 2026', what: 'Dive Club interview', note: 'Designers outside Sublime ask for their own.', href: 'https://www.youtube.com/watch?v=628c4YuxAEM' },
  { when: 'Oct 2026', what: 'Open-source launch', note: 'More than 600 signed up for the Maven lesson.', href: 'https://maven.com/p/0e87f2/build-your-own-ai-design-sandbox' },
];

/** Joe's own pull request going in, from the Studio repository's timeline. */
function Merged() {
  return (
    <ol aria-label="Joe's pull request to Design Studio" className="mt-8 text-[15px] text-muted-foreground">
      <li className="flex items-center gap-3 border-t border-foreground/20 py-3.5"><HugeiconsIcon icon={Tick02Icon} size={16} aria-hidden="true" className="text-foreground" /><span><b className="font-medium text-foreground">github-actions</b> bot approved these changes</span></li>
      <li className="flex items-center gap-3 border-y border-foreground/20 py-3.5"><HugeiconsIcon icon={GitMergeIcon} size={16} aria-hidden="true" className="text-foreground" /><span><b className="font-medium text-foreground">joesalowitz</b> enabled auto-merge (squash)</span></li>
    </ol>
  );
}

export default function DesignStudioCaseStudy() {
  return (
    <Site in="work">
      <CaseStudyPage
        title={title}
        caseStudy={caseStudy}
        product="sc"
        actions={
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
            <Link to="design-studio" className={button()}>Explore Design Studio</Link>
            <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>Open source on GitHub <Out /></a>
          </div>
        }
        hero={<Workspace />}
      >
        <Slide {...slide('bet')}><StudioRange /></Slide>
        <Slide {...slide('adoption')}><GalleryGrowth /></Slide>
        <Slide {...slide('agents')}><RulesMap /></Slide>
        <Slide {...slide('scope')}>
          <ScopeCheck />
          <Quote by={<>Joe Salowitz, Product Designer at Sublime, <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className={link}>on X</a></>}>“This isn’t just some little side project y’all — we have essentially replaced Figma with this at Sublime.”</Quote>
          <Merged />
        </Slide>
        <Slide {...slide('handoff')}><Handoff /></Slide>
        <Slide {...slide('press')}>
          <ul className="mt-10 grid gap-x-9 gap-y-12 sm:grid-cols-2 md:mt-14 lg:grid-cols-3">{press.map(p => <li key={p.title}><MediaCard {...p} /></li>)}</ul>
        </Slide>
        <Slide {...slide('rebuild')}><OpenStudio /></Slide>
        <Slide {...slide('lesson')}><Moments label="Design Studio, month by month" items={moments} /></Slide>
      </CaseStudyPage>
    </Site>
  );
}
