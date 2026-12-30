/** @studio-id tcqjeerxp4xxnv57 */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/home-v02.mp4';
import poster from '../../hosted-media/videos/home-v02.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.4, direction: 'Ask for the last prototype, not ‘the street’. The scroll down to the rest of the work is random: land back on Home with the prototype right there, scroll back up, and rest.' });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What Home lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
