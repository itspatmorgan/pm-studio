/** @studio-id rqm1x6xwyc91aqgt */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 22.4, status: 'selected', film: { 'video-screen': '/films/home-home/screen.mp4' } });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Home lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
