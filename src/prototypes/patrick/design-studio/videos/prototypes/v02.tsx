/** @studio-id epjbxt3k1r0bppen */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/prototypes-v02.mp4';
import poster from '../../hosted-media/videos/prototypes-v02.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 1.4, direction: 'The mouse is hard to notice. The brief and the drag onto the canvas don’t help the story. Make it about composing the opening frame, with the canvas as the place it’s worked out.' });

export default function HomePrototypesRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What a prototype lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
