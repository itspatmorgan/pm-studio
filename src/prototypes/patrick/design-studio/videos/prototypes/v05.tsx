/** @studio-id sva6hsvsbgsr3ka1 */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/prototypes-v05.mp4';
import poster from '../../hosted-media/videos/prototypes-v05.jpg';

export const visual = defineVisual({
  format: 'video-screen',
  type: 'reel',
  still: 17.8,
  direction: 'Make it about adding to the environment: break it down into layers, choose their order, and see the changes in the scene. Then just zoom back out, rather than merging the same scene again.',
});

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What a prototype lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
