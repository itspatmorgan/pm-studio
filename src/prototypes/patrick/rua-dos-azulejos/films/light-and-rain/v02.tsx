/** @studio-id chvcwec4s1tzpgd1 */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 07-light-and-rain --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/light-and-rain-v02.mp4';
import poster from '../../hosted-media/films/light-and-rain-v02.jpg';

export const visual = defineVisual({ format: 'slide', still: 12.8, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'The layers of a house after dark, the house they make, and the rain built up over it: the final cut'} />
    </Frame>
  );
}
