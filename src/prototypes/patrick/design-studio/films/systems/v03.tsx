/** @studio-id 60mt4rammeh15q2g */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/systems-v03.mp4';
import poster from '../../hosted-media/films/systems-v03.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.9 });

export default function HomeSystemsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label='What a design system lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
