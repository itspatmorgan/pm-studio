/** @studio-id 1wkyz3khgvfk708d */
import { Storyboard } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/prototypes-v01.json?url';

export const visual = defineVisual({ format: 'video-screen', type: 'reel' });

export default function HomePrototypesStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard src={film} size={formatOf(format)} />
    </Frame>
  );
}
