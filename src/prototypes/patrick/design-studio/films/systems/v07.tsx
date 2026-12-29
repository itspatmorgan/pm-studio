/** @studio-id tv7f8x4yh584dsyk */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/systems-v07.mp4';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 18.5, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label='What a design system lets you do in Design Studio' />
    </Frame>
  );
}
