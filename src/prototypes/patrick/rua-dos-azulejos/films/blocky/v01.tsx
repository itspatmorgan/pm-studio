/** @studio-id rnnbyr6xb0270r24 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/blocky-v01.mp4';
import poster from '../../hosted-media/films/blocky-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 11.3, direction: 'I\'m hearing more background ambience than I think should be there. It should just be silent with the tile pick up and put down sounds.' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'A tile comes out of a wall in 3D, turns in the hand, goes back, and night falls: the final cut'} />
    </Frame>
  );
}
