/** @studio-id xf9jt4hcb3trp0ec */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 19.8, direction: 'Good to go for now.', film: { 'video-screen': '/films/home-prototypes/screen-rough-v08.mp4' } });

export default function HomePrototypesRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What a prototype lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
