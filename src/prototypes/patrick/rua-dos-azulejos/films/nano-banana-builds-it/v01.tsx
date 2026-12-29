/** @studio-id zpf7dvsvkq6h9syx */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/nano-banana-builds-it-v01.mp4';

export const visual = defineVisual({ format: 'slide', still: 20.1 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label={'One press, and a tile is painted, fired, and laid across a house on the street: the final cut'} />
    </Frame>
  );
}
