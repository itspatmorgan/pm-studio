/** @studio-id 1df5pc212kzsbrt4 */
import { Storyboard } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/visuals-v01.json?url';

export const visual = defineVisual({ format: 'video-screen', type: 'reel' });

export default function HomeVisualsStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard src={video} size={formatOf(format)} />
    </Frame>
  );
}
