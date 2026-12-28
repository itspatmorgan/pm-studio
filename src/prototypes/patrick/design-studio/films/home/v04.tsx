/** @studio-id 1n83j46f34ewsh0g */
// The same film as v03, filmed with the studio in dark mode, as the home page shows it to someone whose system is dark.
import { Film } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '../../hosted-media/films/home-v04.mp4';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 20.6 });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Film src={film} size={formatOf(format)} still={visual.still} label='What Home lets you do in Design Studio: the final cut in dark mode' />
    </Frame>
  );
}
