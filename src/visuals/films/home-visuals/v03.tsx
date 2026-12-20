/** @studio-id 8bx329qhh9rm2kyb */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 20.9, film: { 'video-screen': '/films/home-visuals/screen-rough-v03.mp4' } });

export default function HomeVisualsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Visuals lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
