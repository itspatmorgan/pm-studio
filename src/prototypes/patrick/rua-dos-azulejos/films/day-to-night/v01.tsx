/** @studio-id t70qtp5y51zjrmys */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/day-to-night-v01.mp4';
import poster from '../../hosted-media/films/day-to-night-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 14, direction: 'Would be nice if this transitioned smoothly like it does in the app instead of the instant cuts.' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'The end of the street, never leaving it, as its light goes from day to night and round to day, and then it rains: the final cut'} />
    </Frame>
  );
}
