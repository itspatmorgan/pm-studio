/** @studio-id 44k03870xc728t7p */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/home-v08.mp4';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 19.5, status: 'selected' });

export default function HomeHomeFinalCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label='What Home lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
