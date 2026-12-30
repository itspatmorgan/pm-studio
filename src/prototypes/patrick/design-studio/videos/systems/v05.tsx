/** @studio-id e5pd7pswjvdjh9db */
import { Video } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '../../hosted-media/videos/systems-v05.mp4';
import poster from '../../hosted-media/videos/systems-v05.jpg';

export const visual = defineVisual({
  format: 'video-screen',
  type: 'reel',
  still: 19.6,
  direction: 'Smooth out the jump at 16 to 17 seconds. The two clips are very close, but look like they’re filmed at slightly different widths.',
});

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label='What a design system lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
