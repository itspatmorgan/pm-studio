/** @studio-id k7m4p9r2v5w8x3z6 */
import { usePrototypeArtifactHref, useSearchParams } from '@module/prototypes';
import { StreetApp } from './_components/StreetApp';

export default function StreetView() {
  const search = useSearchParams();
  const hrefOf = usePrototypeArtifactHref();
  return <StreetApp initialEraId={search.get('era')} sharedHouse={search.get('house')} title={search.get('title')} address={hrefOf('interactive-street')} howItWasMade={hrefOf('background/how-it-was-made')} sources={hrefOf('background/tile-history')} />;
}
