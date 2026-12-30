/** @studio-id 0htt24m5jpgchkgy */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/home-v07.mp4';
import poster from '../../hosted-media/videos/home-v07.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 19.5 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label={'home: the rough cut'} />
    </Frame>
  );
}
