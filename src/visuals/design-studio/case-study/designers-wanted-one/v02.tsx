/** @studio-id m02wacb2bd0gnzdq */
import { Stage, defineVisual } from '@module/visuals';
import { MediaCard, type Media } from '@/systems/uads/components/media-card';
import launch from '../../assets/launch-post.jpg';

// The press as the case study sets it: each one's own cover, its name and where it was, three across.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/design-studio' });

const press: Media[] = [
  { title: 'Dive Club interview', sub: 'Podcast · Aug 2026', href: 'https://www.youtube.com/watch?v=628c4YuxAEM', image: 'https://i.ytimg.com/vi/628c4YuxAEM/maxresdefault.jpg', alt: 'Dive Club episode cover: building an agent-agnostic prototyping platform' },
  { title: 'Maven Lightning Lesson', sub: 'With Xinran Ma · 600+ registered', href: 'https://maven.com/p/0e87f2/build-your-own-ai-design-sandbox', image: 'https://d2426xcxuh3ht5.cloudfront.net/f9OPHTgQSIKMI3CQ7KfX_Duo%20Instructor%20-%20theme%20a.jpg', alt: 'Maven lesson cover: Build your own AI design sandbox, with Patrick Morgan and Xinran Ma' },
  { title: 'Design Studio open-source launch', sub: '30k+ views on X and LinkedIn', href: 'https://x.com/itspatmorgan/status/2114742504738443277', image: launch, alt: 'The launch video: a coding agent beside the open-source Design Studio, with the Feedback Inbox handoff canvas open' },
];

export default function View() {
  return (
    <Stage format='scene' className='bg-background'>
      <ul className='mx-auto grid w-full max-w-[1120px] gap-x-9 gap-y-12 px-10 sm:grid-cols-2 lg:grid-cols-3'>
        {press.map(p => <li key={p.title}><MediaCard {...p} /></li>)}
      </ul>
    </Stage>
  );
}
