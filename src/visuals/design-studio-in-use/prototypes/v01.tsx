/** @studio-id 1q0byfebyn9q6zvt */
import { Frame, Storyboard, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', direction: 'This tells the story of making Rua. Tell Design Studio’s: what a prototype lets you do there, with Rua only as the example.', film: { 'video-screen': '/films/rua-versions/screen-board.json' } });

export default function HomePrototypesStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard format={format} film={visual.film} />
    </Frame>
  );
}
