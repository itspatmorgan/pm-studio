/** @studio-id ptcyxjmxdxg94ka7 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/systems-v06.mp4';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 19.8 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label='What a design system lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
