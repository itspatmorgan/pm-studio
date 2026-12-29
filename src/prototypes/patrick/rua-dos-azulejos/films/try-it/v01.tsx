/** @studio-id f518s5fzqvqabvmn */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/try-it-v01.mp4';

export const visual = defineVisual({ format: 'slide', still: 9.4 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label={'A house is designed on the empty wall, and it’s one press from the street: the final cut'} />
    </Frame>
  );
}
