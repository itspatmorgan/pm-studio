/** @studio-id qr43pb5ed5w7vbbk */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/visuals-v06.mp4';
import poster from '../../hosted-media/films/visuals-v06.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 18.4 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label='What Visuals lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
