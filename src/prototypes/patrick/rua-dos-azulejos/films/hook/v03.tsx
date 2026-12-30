/** @studio-id w54a2c9pe3pan0cm */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/hook-v03.mp4';
import poster from '../../hosted-media/films/hook-v03.jpg';

export const visual = defineVisual({ format: 'slide', still: 12.6, direction: 'I like this a lot more, but it takes too long to go from the zoomed in tile to the street. I like the bold tile visual up front but it needs to quickly move to the reveal.' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'One tile, drawn back from until it is a house on a street: the final cut'} />
    </Frame>
  );
}
