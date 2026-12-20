/** @studio-id dx2mt02pje0rv4c7 */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

// Its takes and edits are in films/first-reel/, and its storyboard and rough cut are the versions before this one.
export const visual = defineVisual({ format: 'video', alsoAt: ['video-tall'], type: 'reel', still: 3 });

export default function FirstReel() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} src={`/films/first-reel/${format === 'video-tall' ? 'tall' : 'wide'}.mp4`} label='Rua dos Azulejos, a street of tiled houses to design and explore, then Design Studio' />
    </Frame>
  );
}
