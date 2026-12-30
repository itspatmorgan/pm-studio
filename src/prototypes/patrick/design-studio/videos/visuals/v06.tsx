/** @studio-id qr43pb5ed5w7vbbk */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/visuals-v06.mp4';
import poster from '../../hosted-media/videos/visuals-v06.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 18.4 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What Visuals lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
