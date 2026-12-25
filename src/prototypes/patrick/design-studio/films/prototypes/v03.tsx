/** @studio-id hv9kaca53wsny9m0 */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 19.8, status: 'selected', film: { 'video-screen': '/films/home-prototypes/screen.mp4' } });

export default function HomePrototypesRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What a prototype lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
