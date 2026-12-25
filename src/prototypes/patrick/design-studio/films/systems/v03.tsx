/** @studio-id 60mt4rammeh15q2g */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.9, status: 'selected', film: { 'video-screen': '/films/home-systems/screen.mp4' } });

export default function HomeSystemsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What a design system lets you do in Design Studio: the final cut' />
    </Frame>
  );
}
