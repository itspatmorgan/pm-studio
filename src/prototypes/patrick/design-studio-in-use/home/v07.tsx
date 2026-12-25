/** @studio-id qrwjdnsrchfjag0t */
// The same film as v06, filmed with the studio in dark mode, as the home page shows it to someone whose system is dark.
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', direction: 'Approved: make it final and put it on the home page.', still: 20.6, film: { 'video-screen': '/films/home-home-dark/screen-rough-v04.mp4' } });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Home lets you do in Design Studio: a rough cut in dark mode' />
    </Frame>
  );
}
