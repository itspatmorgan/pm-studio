/** @studio-id rqm1x6xwyc91aqgt */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/home-v03.mp4';
import poster from '../../hosted-media/films/home-v03.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 22.4, direction: 'Film it again in today’s studio: Visuals is part of each prototype now, and Home has changed.' });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label='What Home lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
