/** @studio-id 29mx64gsd7vkwqfk */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.9, film: { 'video-screen': '/films/home-systems/screen-rough-v03.mp4' } });

export default function HomeSystemsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What a design system lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
