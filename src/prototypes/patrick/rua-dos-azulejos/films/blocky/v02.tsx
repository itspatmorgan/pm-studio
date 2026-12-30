/** @studio-id amgfx6fq567kegqw */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 03-blocky --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/blocky-v02.mp4';
import poster from '../../hosted-media/films/blocky-v02.jpg';

export const visual = defineVisual({ format: 'slide', still: 11.3, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'A tile comes out of a wall in 3D, turns in the hand, goes back, and night falls: the final cut'} />
    </Frame>
  );
}
