/** @studio-id ygw4xnkxysgng7zj */
import { Storyboard } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/prototypes-v04.json?url';

export const visual = defineVisual({ format: 'video-screen', type: 'reel' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard src={film} size={formatOf(format)} />
    </Frame>
  );
}
