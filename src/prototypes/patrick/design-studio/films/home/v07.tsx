/** @studio-id 0htt24m5jpgchkgy */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/home-v07.mp4';
import poster from '../../hosted-media/films/home-v07.jpg';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 19.5 });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'home: the rough cut'} />
    </Frame>
  );
}
