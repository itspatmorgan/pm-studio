/** @studio-id k8a92z6jj90ydmk5 */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 09-design-a-house --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/design-a-house-v01.mp4';
import poster from '../../hosted-media/films/design-a-house-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 13.2, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'Pick a style, then a picture, then colors, and the house changes with each: the final cut'} />
    </Frame>
  );
}
