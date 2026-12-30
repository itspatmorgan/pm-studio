/** @studio-id x89491yjf9z9k55t */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 12-look-around --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/look-around-v01.mp4';
import poster from '../../hosted-media/films/look-around-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 18.9, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'A look around the prototype: its canvas of early versions, how it was made, its sound desk, and the film the thread opened with: the final cut'} />
    </Frame>
  );
}
