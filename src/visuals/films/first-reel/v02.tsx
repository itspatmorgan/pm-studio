/** @studio-id 7zmpv74ammmt226e */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video', alsoAt: ['video-tall'], type: 'reel', film: { video: '/films/first-reel/wide-rough.mp4', 'video-tall': '/films/first-reel/tall-rough.mp4' } });

export default function FirstReelRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='Rua dos Azulejos, then Design Studio: a rough cut' />
    </Frame>
  );
}
