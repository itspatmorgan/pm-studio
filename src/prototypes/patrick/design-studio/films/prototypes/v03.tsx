/** @studio-id hv9kaca53wsny9m0 */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/prototypes-v03.mp4';
import poster from '../../hosted-media/films/prototypes-v03.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 19.8 });

export default function HomePrototypesRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label='What a prototype lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
