/** @studio-id ve467wx93thr2a1e */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 01-hook --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/hook-v04.mp4';
import poster from '../../hosted-media/films/hook-v04.jpg';

export const visual = defineVisual({ format: 'slide', still: 9, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'One tile, drawn back from until it is a house on a street: the final cut'} />
    </Frame>
  );
}
