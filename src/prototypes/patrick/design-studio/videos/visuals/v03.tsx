/** @studio-id tvxf86a06v3p2n0r */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/visuals-v03.mp4';
import poster from '../../hosted-media/videos/visuals-v03.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 20.9 });

export default function HomeVisualsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What Visuals lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
