/** @studio-id vskv6m9d1tsmgms6 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/hook-v01.mp4';

export const visual = defineVisual({ format: 'slide', still: 14.2 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label={'One walk along the street by day, past every house, to where Lisbon opens up behind the last of them: the final cut'} />
    </Frame>
  );
}
