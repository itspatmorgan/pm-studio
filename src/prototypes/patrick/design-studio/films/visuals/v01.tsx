/** @studio-id 1df5pc212kzsbrt4 */
import { Storyboard } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/visuals-v01.json?url';

export const visual = defineVisual({ format: 'video-screen', type: 'reel' });

export default function HomeVisualsStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard src={film} size={formatOf(format)} />
    </Frame>
  );
}
