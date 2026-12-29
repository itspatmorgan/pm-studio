/** @studio-id 58ema1wr289grqn2 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/one-shot-v01.mp4';

export const visual = defineVisual({ format: 'slide', still: 9.4 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label={'A soft brush lifts years of soot off a wall of Lisbon tiles: the final cut'} />
    </Frame>
  );
}
