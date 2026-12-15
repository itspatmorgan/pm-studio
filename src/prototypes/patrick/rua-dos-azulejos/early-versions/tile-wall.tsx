/** @studio-id hhhxhvtfr228aee2 */
import { useSearchParams } from '@module/prototypes';
import { TileWallApp } from '../_tile-wall/TileWallApp';

export default function TileWallView() {
  const search = useSearchParams();
  return <TileWallApp initialEraId={search.get('era')} />;
}
