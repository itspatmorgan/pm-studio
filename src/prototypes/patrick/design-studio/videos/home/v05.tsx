/** @studio-id ymgyzn2h8zhesz1w */
import { Storyboard } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/home-v05.json?url';

export const visual = defineVisual({ format: 'video-screen', type: 'reel' });

export default function HomeHomeStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard src={video} size={formatOf(format)} />
    </Frame>
  );
}
