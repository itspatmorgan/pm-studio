import { useEffect, useRef, useState } from 'react';
import type { EmbedProps } from '#studio/data';
import { Video } from './lib';
import { type Finished, loadVideo } from './load';

/** A video where something else shows it, such as its card or a canvas: the still of the finished video, which plays once it's been
 *  held and is let go, as a card is while it's pointed at. So a page of videos downloads only pictures. */
export default function VideoEmbed({ proto, item, width, height, still }: EmbedProps) {
  const [finished, setFinished] = useState<Finished>();
  const held = useRef(still);
  held.current ||= still;
  useEffect(() => {
    let here = true;
    loadVideo({ proto, item }).then(
      video => here && setFinished(video?.finished ?? {}),
      () => here && setFinished({}),
    );
    return () => {
      here = false;
    };
  }, [proto, item]);
  if (!finished) return null;
  const label = item.path.split('/').at(-1)!.replace(/\.otio$/, '').replaceAll('-', ' ');
  // What shows it waits for this before taking its place.
  return (
    <div data-artifact-phase='ready' className='overflow-hidden' style={{ width, height }}>
      {(still || !held.current) && finished.still ? <img src={finished.still} alt={label} className='block size-full object-cover' /> : <Video src={finished.src ?? ''} poster={finished.still} size={{ width, height }} label={label} />}
    </div>
  );
}
