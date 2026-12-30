/** @studio-id rqm1x6xwyc91aqgt */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/home-v03.mp4';
import poster from '../../hosted-media/videos/home-v03.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 22.4, direction: 'Video it again in today’s studio: Visuals is part of each prototype now, and Home has changed.' });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What Home lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
