/** @studio-id 28dx4hrdqphqkez0 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/sound-v02.mp4';

export const visual = defineVisual({ format: 'slide', still: 17.9 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label={'The desk its street is mixed on: bells, a tram, a guitar, and the street they make: the final cut'} />
    </Frame>
  );
}
