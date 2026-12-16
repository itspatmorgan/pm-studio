/** @studio-id amd8wttcn94q5m93 */
import { useSearchParams } from '@module/prototypes';
import { RestorationApp } from '../_components/RestorationApp';

export default function RestorationView() {
  const search = useSearchParams();
  return <RestorationApp initialFacadeId={search.get('facade')} />;
}
