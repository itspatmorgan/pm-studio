/** @studio-id p15zhxgsxznf8h38 */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/systems-v02.mp4';
import poster from '../../hosted-media/videos/systems-v02.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.9, direction: 'Say what really happens: the primary color changes in the design system, and the prototype assigned to it inherits the change. It doesn’t ‘belong to the street’. Specific, as a designer would say it, without naming tokens.' });

export default function HomeSystemsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What a design system lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
