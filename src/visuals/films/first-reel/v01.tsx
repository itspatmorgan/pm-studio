/** @studio-id txvxen95nw4xgyqm */
import { Frame, Storyboard, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video', alsoAt: ['video-tall'], type: 'reel' });

export default function FirstReelStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard format={format} src={`/films/first-reel/${format === 'video-tall' ? 'tall' : 'wide'}-board.json`} />
    </Frame>
  );
}
