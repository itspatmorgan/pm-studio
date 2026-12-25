/** @studio-id tvxf86a06v3p2n0r */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 20.9, status: 'selected', film: { 'video-screen': '/films/home-visuals/screen.mp4' } });

export default function HomeVisualsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Visuals lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
