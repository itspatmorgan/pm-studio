/** @studio-id 755v0k9ar0b6tvbm */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/home-v06.mp4';
import poster from '../../hosted-media/films/home-v06.jpg';

export const visual = defineVisual({
  format: 'video-screen',
  type: 'reel',
  still: 20.9,
  direction: 'We can shorten the clip a little bit. You can just click back to home and have that be the end. You don’t need that extra scroll at the end.',
});

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label='What Home lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
