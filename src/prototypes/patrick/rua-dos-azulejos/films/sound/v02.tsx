/** @studio-id 28dx4hrdqphqkez0 */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 08-sound --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/sound-v02.mp4';
import poster from '../../hosted-media/films/sound-v02.jpg';

export const visual = defineVisual({ format: 'slide', still: 17.9, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'The desk its street is mixed on: bells, a tram, a guitar, and the street they make: the final cut'} />
    </Frame>
  );
}
