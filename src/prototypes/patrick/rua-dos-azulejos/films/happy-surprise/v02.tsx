/** @studio-id b7sty50ts9n1vpq4 */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 04-happy-surprise --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/happy-surprise-v02.mp4';
import poster from '../../hosted-media/films/happy-surprise-v02.jpg';

export const visual = defineVisual({ format: 'slide', still: 7.4, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'A tile drawn in code, the same tile from Nano Banana, and a house wearing it: the final cut'} />
    </Frame>
  );
}
