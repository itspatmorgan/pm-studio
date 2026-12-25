/** @studio-id 1wkyz3khgvfk708d */
import { Frame, Storyboard, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', film: { 'video-screen': '/films/home-prototypes/screen-board-v02.json' } });

export default function HomePrototypesStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard format={format} film={visual.film} />
    </Frame>
  );
}
