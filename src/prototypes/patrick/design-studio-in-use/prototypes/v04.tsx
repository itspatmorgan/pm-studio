/** @studio-id xjgj83knxpfdj7w6 */
import { Frame, Storyboard, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', film: { 'video-screen': '/films/home-prototypes/screen-board-v04.json' }, direction: '“Closest to us, so it moves fastest” isn’t clear. Start with the branch further back in the stack, then ask for it to be brought to the foreground.' });

export default function HomePrototypesStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard format={format} film={visual.film} />
    </Frame>
  );
}
