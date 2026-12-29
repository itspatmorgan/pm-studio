/** @studio-id k8a92z6jj90ydmk5 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/design-a-house-v01.mp4';

export const visual = defineVisual({ format: 'slide', still: 13.2 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label={'Pick a style, then a picture, then colors, and the house changes with each: the final cut'} />
    </Frame>
  );
}
