/** @studio-id 7zmpv74ammmt226e */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video', alsoAt: ['video-tall'], type: 'reel' });

export default function FirstReelRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} src={`/films/first-reel/${format === 'video-tall' ? 'tall' : 'wide'}-rough.mp4`} label='Rua dos Azulejos, then Design Studio: a rough cut' />
    </Frame>
  );
}
