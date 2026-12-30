/** @studio-id 34a3thggq4tj9yra */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/visuals-v05.mp4';
import poster from '../../hosted-media/films/visuals-v05.jpg';

export const visual = defineVisual({
  format: 'video-screen',
  type: 'reel',
  still: 19.3,
  direction: 'Don’t say ‘as the lamps come on’. Just describe the time of day.',
});

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label='What Visuals lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
