/** @studio-id k7m4p9r2v5w8x3z6 */
import { useSearchParams } from '@module/prototypes';
import { LivingWallApp } from './_components/LivingWallApp';

export default function LivingWallView() {
  const search = useSearchParams();
  return <LivingWallApp initialEraId={search.get('era')} />;
}
