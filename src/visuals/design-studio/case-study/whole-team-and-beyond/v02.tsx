/** @studio-id nhk8dfvtrr2b2t8q */
import { Stage, defineVisual } from '@module/visuals';
import { Moments, type Moment } from '@/systems/uads/components/case-study';

// The lesson as the case study sets it: month by month, what happened, as rows of Paper's own list.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/design-studio' });

const moments: Moment[] = [
  { when: 'Jan 2026', what: 'One folder of screens', note: 'A place to try agent configuration ideas without building a new app each time.' },
  { when: 'Mar 2026', what: 'Opens to the team, and becomes Design Studio', note: 'Each person gets a folder of their own to prototype in, and the name grows past product design.' },
  { when: 'May 2026', what: 'Sublime’s own AI agent connects', note: 'Gimlet, the company’s internal agent, can search it and act in it from Slack.' },
  { when: 'Jun 2026', what: 'The real components arrive', note: 'An agent ported Sublime’s production components one by one, so prototypes look like the product.' },
  { when: 'Jul 2026', what: 'Canvases, and the first end-to-end workflow', note: 'A brief, flows in low fidelity, then high fidelity, side by side on a canvas, with comments right on the design.' },
  { when: 'Aug 2026', what: 'Dive Club interview', note: 'Designers outside Sublime ask for their own.', href: 'https://www.youtube.com/watch?v=628c4YuxAEM' },
  { when: 'Oct 2026', what: 'Open-source launch', note: 'More than 600 signed up for the Maven lesson.', href: 'https://maven.com/p/0e87f2/build-your-own-ai-design-sandbox' },
];

export default function View() {
  return (
    <Stage format='scene' className='bg-background'>
      <div className='mx-auto w-full max-w-[1120px] px-10'>
        <Moments label='Design Studio, month by month' items={moments} />
      </div>
    </Stage>
  );
}
