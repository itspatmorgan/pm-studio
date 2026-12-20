/** @studio-id dx2mt02pje0rv4c7 */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';
import tallPoster from '../hosted-media/first-reel-v01-tall.jpg';
import tall from '../hosted-media/first-reel-v01-tall.mp4';
import widePoster from '../hosted-media/first-reel-v01-wide.jpg';
import wide from '../hosted-media/first-reel-v01-wide.mp4';

// Its takes and edits are in films/first-reel/.
export const visual = defineVisual({ format: 'video', alsoAt: ['video-tall'], type: 'reel', still: 3 });

export default function FirstReel() {
  const format = useFormat(visual);
  const film = format === 'video-tall' ? { src: tall, poster: tallPoster } : { src: wide, poster: widePoster };
  return (
    <Frame format={format}>
      <Video format={format} {...film} label='Rua dos Azulejos, a street of tiled houses to design and explore, then Design Studio' />
    </Frame>
  );
}
