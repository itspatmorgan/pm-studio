/** @studio-id stfezh0kpetyk66n */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 05-day-to-night --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/day-to-night-v02.mp4';
import poster from '../../hosted-media/films/day-to-night-v02.jpg';

export const visual = defineVisual({ format: 'slide', still: 13.7, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'The end of the street, never leaving it, as its light fades from day to night and round to a rainy day: the final cut'} />
    </Frame>
  );
}
