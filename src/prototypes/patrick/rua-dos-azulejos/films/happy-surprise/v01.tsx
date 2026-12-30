/** @studio-id w9xexfb0kmwn0wy4 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/happy-surprise-v01.mp4';
import poster from '../../hosted-media/films/happy-surprise-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 7.4, direction: 'Feels like it should cut to the individual house image, not the street.' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'A tile drawn in code, the same tile from Nano Banana, and a house wearing it: the final cut'} />
    </Frame>
  );
}
