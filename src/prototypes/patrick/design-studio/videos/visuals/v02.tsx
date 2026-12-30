/** @studio-id c4gpw7mpcnwyxv4f */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/visuals-v02.mp4';
import poster from '../../hosted-media/videos/visuals-v02.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 20.9, direction: 'Nobody knows what ‘the street’ is. Share Rua dos Azulejos for what people can do in it: explore the historic tile designs and add a house of their own.' });

export default function HomeVisualsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What Visuals lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
