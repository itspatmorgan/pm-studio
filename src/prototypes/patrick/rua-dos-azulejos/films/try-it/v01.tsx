/** @studio-id f518s5fzqvqabvmn */
// Made with: pnpm film patrick/rua-dos-azulejos/films/thread --cut 11-try-it --add. Its next version is made the same way, from its script, not by copying this file.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/try-it-v01.mp4';
import poster from '../../hosted-media/films/try-it-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 9.4, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'A house is designed on the empty wall, and it’s one press from the street: the final cut'} />
    </Frame>
  );
}
