/** @studio-id hq0a7fx1a860k64r */
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/sound-v01.mp4';
import poster from '../../hosted-media/films/sound-v01.jpg';

export const visual = defineVisual({ format: 'slide', still: 15.4, direction: 'I want to hear the guitar too. It helps capture the dreamy ambience.' });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} poster={poster} size={formatOf(format)} still={visual.still} label={'The desk its street is mixed on, and the street it makes: the final cut'} />
    </Frame>
  );
}
