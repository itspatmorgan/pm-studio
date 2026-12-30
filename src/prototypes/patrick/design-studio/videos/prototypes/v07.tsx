/** @studio-id 739s176g2jdm4xt3 */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/prototypes-v07.mp4';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 20.5, status: 'selected' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} size={formatOf(format)} still={visual.still} label='What a prototype lets you do in Design Studio' />
    </Frame>
  );
}
