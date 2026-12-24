/** @studio-id 3hz4s3qsy7cgmawz */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', direction: 'Approved: make it final and put it on the home page.', still: 16.9, film: { 'video-screen': '/films/home-systems/screen-rough-v04.mp4' } });

export default function HomeSystemsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What a design system lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
