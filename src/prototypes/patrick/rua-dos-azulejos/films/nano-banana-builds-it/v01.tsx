/** @studio-id zpf7dvsvkq6h9syx */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 10-nano-banana-builds-it --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/nano-banana-builds-it-v01.mp4';
import poster from '../../hosted-media/films/nano-banana-builds-it-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 20.1, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'One press, and a tile is painted, fired, and laid across a house on the street: the final cut'} />
    </Frame>
  );
}
