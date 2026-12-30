/** @studio-id pf8dwkka2qgrd24z */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/hook-v02.mp4';
import poster from '../../hosted-media/films/hook-v02.jpg';

export const visual = defineVisual({ format: 'slide', still: 2.9, direction: 'I both like it and also I think it\'s moving too fast for my eyes to focus and actually see, which is essential for it to work as the opening hook.' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'The street’s name painted on its wall, then the whole street in one move: the final cut'} />
    </Frame>
  );
}
