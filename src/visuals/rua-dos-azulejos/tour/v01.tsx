/** @studio-id txvxen95nw4xgyqm */
import { Frame, Storyboard, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video', alsoAt: ['video-tall'], type: 'reel', film: { video: '/films/first-reel/wide-board.json', 'video-tall': '/films/first-reel/tall-board.json' } });

export default function FirstReelStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard format={format} film={visual.film} />
    </Frame>
  );
}
