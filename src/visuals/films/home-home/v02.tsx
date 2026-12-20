/** @studio-id zvjertaf7f7r5w37 */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.4, film: { 'video-screen': '/films/home-home/screen-rough-v02.mp4' } });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Home lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
