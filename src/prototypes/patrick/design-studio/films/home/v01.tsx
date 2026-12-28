/** @studio-id a04495twsw36kx5v */
import { Storyboard } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/home-v01.json?url';

export const visual = defineVisual({ format: 'video-screen', type: 'reel' });

export default function HomeHomeStoryboard() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Storyboard src={film} size={formatOf(format)} />
    </Frame>
  );
}
