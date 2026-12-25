/** @studio-id epjbxt3k1r0bppen */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 1.4, direction: 'The mouse is hard to notice. The brief and the drag onto the canvas don’t help the story. Make it about composing the opening frame, with the canvas as the place it’s worked out.', film: { 'video-screen': '/films/home-prototypes/screen-rough-v03.mp4' } });

export default function HomePrototypesRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What a prototype lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
