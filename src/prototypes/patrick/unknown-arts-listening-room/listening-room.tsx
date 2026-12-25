/** @studio-id 52j87yyb55pxcc4x */
import { usePrototypeArtifactHref } from '@module/prototypes';
import { Gallery } from './_components/Gallery';

// The room the music is shown in: a gallery wall, a record player, and the song's film projected beside it.
export default function ListeningRoom() {
  const hrefOf = usePrototypeArtifactHref();
  return <Gallery howItWasMade={hrefOf('making-of/about-the-room')} sources={hrefOf('making-of/sources-and-credits')} />;
}
