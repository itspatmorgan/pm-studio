/** @studio-id dhaq6m4gwra1sm59 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/prototypes-v06.mp4';
import poster from '../../hosted-media/films/prototypes-v06.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 18.9 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label='What a prototype lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
