/** @studio-id 44k03870xc728t7p */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/home-v08.mp4';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 19.5 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label={'home: the final cut'} />
    </Frame>
  );
}
