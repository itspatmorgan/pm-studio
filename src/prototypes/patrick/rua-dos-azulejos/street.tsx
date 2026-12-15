/** @studio-id k7m4p9r2v5w8x3z6 */
import { usePrototypeArtifactHref, useSearchParams } from '@module/prototypes';
import { StreetApp } from './_components/StreetApp';

export default function StreetView() {
  const search = useSearchParams();
  const address = usePrototypeArtifactHref()('street');
  return <StreetApp initialEraId={search.get('era')} sharedHouse={search.get('house')} address={address} />;
}
