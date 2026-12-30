/** @studio-id pf8dwkka2qgrd24z */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/hook-v02.mp4';

export const visual = defineVisual({ format: 'slide', still: 17.1 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label={'The street’s name painted on its wall, then the whole street in one move: the final cut'} />
    </Frame>
  );
}
