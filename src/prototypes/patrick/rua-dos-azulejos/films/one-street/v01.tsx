/** @studio-id ndszwa8bkwc03e97 */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 06-one-street --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/one-street-v01.mp4';
import poster from '../../hosted-media/films/one-street-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 14.2, direction: 'The movement has a small jerk that repeats.' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'One house, in one place: the template it was drawn on, its sky cut away, and the street that joins up around it: the final cut'} />
    </Frame>
  );
}
