/** @studio-id n6tatnxdekg4rwst */
import { Storyboard } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/systems-v01.json?url';

export const visual = defineVisual({ format: 'video-screen', type: 'reel' });

export default function HomeSystemsStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard src={video} size={formatOf(format)} />
    </Frame>
  );
}
